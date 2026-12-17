import assert from "node:assert/strict";
import crypto from "node:crypto";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import checkoutRoutes from "../routes/checkoutRoutes.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

const jwtSecret = process.env.JWT_SECRET;
const fixtureIdA = new mongoose.Types.ObjectId();
const fixtureIdB = new mongoose.Types.ObjectId();
const supportedStatuses = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];
const statusesA = supportedStatuses.slice(0, 4);
const statusesB = supportedStatuses.slice(4);
const orderIdsA = statusesA.map(() => new mongoose.Types.ObjectId());
const orderIdsB = statusesB.map(() => new mongoose.Types.ObjectId());
const fixtureTag = `${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
let passed = 0;
let failed = 0;
let server;

const check = (condition, name) => {
  assert.ok(condition, name);
  console.log(`  [PASS] ${name}`);
  passed += 1;
};

const makeOrder = (customerId, orderId, suffix, orderStatus) => ({
  _id: orderId,
  customerId,
  customerName: `Test Customer ${suffix}`,
  customerEmail: `customer-${suffix}-${fixtureTag}@example.com`,
  orderNumber: `BM-ORDER-ISOLATION-${fixtureTag}-${suffix}`,
  idempotencyKey: `customer-orders-test-${fixtureTag}-${suffix}`,
  products: [{
    productId: suffix.startsWith("A") ? 987654321 : 987654322,
    productName: `Isolated test product ${suffix}`,
    productImage: "",
    productPrice: 10,
    quantity: 1,
    subtotal: 10,
  }],
  subtotal: 10,
  totalAmount: 10,
  deliveryAddress: {
    fullName: `Test Customer ${suffix}`,
    phone: "0000000000",
    house: "Test House",
    street: "Test Street",
    city: "Test City",
    state: "Test State",
    pincode: "000000",
    instructions: "",
  },
  paymentMethod: "Cash on Delivery",
  paymentStatus: "Pending",
  orderStatus,
  orderDate: new Date(),
});

const requestJson = async (baseUrl, path, token, options = {}) => {
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  return { response, data: await response.json() };
};

const run = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri || !jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
    throw new Error("A configured MongoDB URI and 32-byte JWT secret are required for order API tests.");
  }
  await mongoose.connect(mongoUri, {
    dbName: "bizmitra",
    serverSelectionTimeoutMS: 10000,
  });

  try {
    await User.create([
      {
        _id: fixtureIdA,
        name: "Order Test Customer A",
        email: `customer-a-${fixtureTag}@example.com`,
        password: "OrderIsolationTestPassA1!",
      },
      {
        _id: fixtureIdB,
        name: "Order Test Customer B",
        email: `customer-b-${fixtureTag}@example.com`,
        password: "OrderIsolationTestPassB1!",
      },
    ]);
    await Order.create([
      ...statusesA.map((status, index) => makeOrder(fixtureIdA, orderIdsA[index], `A-${index}`, status)),
      ...statusesB.map((status, index) => makeOrder(fixtureIdB, orderIdsB[index], `B-${index}`, status)),
    ]);

    const app = express();
    app.use(express.json());
    app.use("/api/checkout", checkoutRoutes);
    app.use((req, res) => res.status(404).json({
      success: false,
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    }));
    server = await new Promise((resolve, reject) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
      instance.once("error", reject);
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}/api/checkout`;
    const tokenA = jwt.sign({ id: String(fixtureIdA), role: "customer" }, jwtSecret, { expiresIn: "5m" });
    const tokenB = jwt.sign({ id: String(fixtureIdB), role: "customer" }, jwtSecret, { expiresIn: "5m" });

    const accountA = await requestJson(baseUrl, "/orders", tokenA);
    const accountB = await requestJson(baseUrl, "/orders", tokenB);
    check(accountA.response.status === 200 && accountA.data.orders.length === statusesA.length
      && accountA.data.orders.every((order) => order.orderNumber.includes("-A-")),
    "Account A sees only Account A's order");
    check(accountB.response.status === 200 && accountB.data.orders.length === statusesB.length
      && accountB.data.orders.every((order) => order.orderNumber.includes("-B-")),
    "Account B sees only Account B's order");

    const returnedStatuses = [...accountA.data.orders, ...accountB.data.orders]
      .map((order) => order.orderStatus)
      .sort();
    check(JSON.stringify(returnedStatuses) === JSON.stringify([...supportedStatuses].sort()),
      "The API returns all seven supported order statuses");

    const ownDetails = await requestJson(baseUrl, `/orders/${orderIdsA[0]}`, tokenA);
    check(ownDetails.response.status === 200 && ownDetails.data.order.orderStatus === "Pending",
      "Account A can access its own order details");

    const crossAccountDetails = await requestJson(baseUrl, `/orders/${orderIdsB[0]}`, tokenA);
    check(crossAccountDetails.response.status === 404,
      "Account A receives not found when requesting Account B's order ID");

    const reverseCrossAccountDetails = await requestJson(baseUrl, `/orders/${orderIdsA[0]}`, tokenB);
    check(reverseCrossAccountDetails.response.status === 404,
      "Account B receives not found when requesting Account A's order ID");

    const spoofedQuery = await requestJson(baseUrl, `/orders?customerId=${fixtureIdB}`, tokenA);
    check(spoofedQuery.response.status === 200
      && spoofedQuery.data.orders.length === statusesA.length
      && spoofedQuery.data.orders.every((order) => order.orderNumber.includes("-A-")),
    "A submitted customerId query cannot change the authenticated account's order scope");

    const unauthenticated = await requestJson(baseUrl, "/orders");
    check(unauthenticated.response.status === 401, "Unauthenticated order listing is rejected");

    const attemptedUpdate = await requestJson(baseUrl, `/orders/${orderIdsB[0]}`, tokenA, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: "Delivered" }),
    });
    check(attemptedUpdate.response.status === 404,
      "Customer order API does not expose a customer order-modification endpoint");
  } finally {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await Order.deleteMany({ _id: { $in: [...orderIdsA, ...orderIdsB] } });
    await User.deleteMany({ _id: { $in: [fixtureIdA, fixtureIdB] } });
    await mongoose.disconnect();
  }
};

run()
  .then(() => {
    console.log(`\nCustomer order API tests: ${passed} passed, ${failed} failed.`);
  })
  .catch((error) => {
    failed += 1;
    console.error(`\nCustomer order API tests failed: ${error.message}`);
    process.exitCode = 1;
  });
