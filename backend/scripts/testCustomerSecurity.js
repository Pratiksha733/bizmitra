import assert from "node:assert/strict";
import crypto from "node:crypto";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { Wishlist } from "../models/Wishlist.js";
import cartRoutes from "../routes/cartRoutes.js";
import checkoutRoutes from "../routes/checkoutRoutes.js";
import productRoutes from "../routes/productRoutes.js";
import userAuthRoutes from "../routes/userAuthRoutes.js";
import wishlistRoutes from "../routes/wishlistRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

const jwtSecret = process.env.JWT_SECRET;
const fixtureTag = `${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
const customerIds = Array.from({ length: 3 }, () => new mongoose.Types.ObjectId());
const productIds = Array.from({ length: 3 }, () => crypto.randomInt(1000000000, 2000000000));
const seededOrderIds = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
const customerEmails = ["A", "B", "C"].map((suffix) => `security-${suffix}-${fixtureTag}@example.com`);
const registrationEmail = `security-register-${fixtureTag}@example.com`;
let createdOrderId;
let server;
let passed = 0;

const check = (condition, name) => {
  assert.ok(condition, name);
  console.log(`  [PASS] ${name}`);
  passed += 1;
};

const call = async (baseUrl, path, { token, authorization, method = "GET", body } = {}) => {
  const headers = {};
  if (authorization) headers.Authorization = authorization;
  else if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { response, data: await response.json() };
};

const makeProduct = (id, name, inStock = true, stockCount = 8) => ({
  id,
  name,
  category: "Accessories",
  price: 125.5,
  originalPrice: 150,
  image: `https://example.com/${id}.jpg`,
  description: "Temporary customer security integration test product.",
  inStock,
  stockCount,
});

const makeSeedOrder = (customerId, orderId, suffix, productId) => ({
  _id: orderId,
  customerId,
  customerName: `Security Customer ${suffix}`,
  customerEmail: `security-${suffix.toLowerCase()}-${fixtureTag}@example.com`,
  orderNumber: `BM-SECURITY-${fixtureTag}-${suffix}`,
  idempotencyKey: `customer-security-${fixtureTag}-${suffix}`,
  products: [{
    productId,
    productName: `Security order product ${suffix}`,
    productImage: "",
    productPrice: 10,
    quantity: 1,
    subtotal: 10,
  }],
  subtotal: 10,
  totalAmount: 10,
  deliveryAddress: {
    fullName: `Security Customer ${suffix}`,
    phone: "9876543210",
    house: "Security House",
    street: "Security Street",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560001",
    instructions: "",
  },
  paymentMethod: "Cash on Delivery",
  paymentStatus: "Pending",
  orderStatus: "Pending",
  orderDate: new Date(),
});

const makeAddress = (fullName) => ({
  fullName,
  phone: "9876543210",
  house: "Flat 12",
  street: "Test Main Road",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560001",
  instructions: "",
});

const run = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri || !jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
    throw new Error("A configured MongoDB URI and 32-byte JWT secret are required for security tests.");
  }
  await mongoose.connect(mongoUri, {
    dbName: "bizmitra",
    serverSelectionTimeoutMS: 10000,
  });

  try {
    await User.create(customerIds.map((id, index) => ({
      _id: id,
      name: `Security Customer ${String.fromCharCode(65 + index)}`,
      email: customerEmails[index],
      password: `CustomerSecurityPass${String.fromCharCode(65 + index)}1!`,
    })));
    await Product.create([
      makeProduct(productIds[0], "Security Order Product", true, 1),
      makeProduct(productIds[1], "Security Wishlist Product"),
      makeProduct(productIds[2], "Security Unavailable Product", false, 0),
    ]);
    await Order.create([
      makeSeedOrder(customerIds[1], seededOrderIds[0], "B", productIds[0]),
      makeSeedOrder(customerIds[2], seededOrderIds[1], "C", productIds[0]),
    ]);

    const app = express();
    app.use(express.json({ limit: "2mb" }));
    app.use("/api/user", userAuthRoutes);
    app.use("/api/cart", cartRoutes);
    app.use("/api/wishlist", wishlistRoutes);
    app.use("/api/checkout", checkoutRoutes);
    app.use("/api/products", productRoutes);
    app.use((req, res) => res.status(404).json({
      success: false,
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    }));
    server = await new Promise((resolve, reject) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
      instance.once("error", reject);
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
    const tokens = customerIds.map((id) =>
      jwt.sign({ id: String(id), role: "customer" }, jwtSecret, { expiresIn: "5m" })
    );
    const [tokenA, tokenB, tokenC] = tokens;

    const profileA = await call(baseUrl, "/user/me", { token: tokenA });
    const profileB = await call(baseUrl, "/user/me", { token: tokenB });
    check(profileA.data.user?.id === String(customerIds[0])
      && profileB.data.user?.id === String(customerIds[1])
      && !("password" in profileA.data.user),
    "Profiles are token-scoped and omit password fields");

    const profileUpdate = await call(baseUrl, "/user/profile", {
      token: tokenA,
      method: "PUT",
      body: {
        userId: String(customerIds[1]),
        customerId: String(customerIds[1]),
        role: "admin",
        name: "Updated Security Customer A",
        phone: "9876543211",
      },
    });
    const profileBAfter = await call(baseUrl, "/user/me", { token: tokenB });
    check(profileUpdate.response.ok && profileUpdate.data.user.role === "customer"
      && profileBAfter.data.user.name === "Security Customer B",
    "Profile updates ignore submitted identity and role fields");

    const invalidProfile = await call(baseUrl, "/user/profile", {
      token: tokenA,
      method: "PUT",
      body: { name: { $ne: "" } },
    });
    check(invalidProfile.response.status === 400, "Malformed profile values are rejected");

    const addressA = await call(baseUrl, "/user/addresses", {
      token: tokenA,
      method: "POST",
      body: { ...makeAddress("Security Customer A"), customerId: String(customerIds[1]) },
    });
    const addressB = await call(baseUrl, "/user/addresses", {
      token: tokenB,
      method: "POST",
      body: makeAddress("Security Customer B"),
    });
    const addressesA = await call(baseUrl, "/user/addresses", { token: tokenA });
    const addressesB = await call(baseUrl, "/user/addresses", { token: tokenB });
    const addressesC = await call(baseUrl, "/user/addresses", { token: tokenC });
    check(addressA.response.status === 201 && addressB.response.status === 201
      && addressesA.data.addresses.length === 1
      && addressesA.data.addresses[0].fullName === "Security Customer A"
      && addressesB.data.addresses.length === 1
      && addressesC.data.addresses.length === 0,
    "Saved addresses are private to each authenticated customer");

    const invalidAddress = await call(baseUrl, "/user/addresses", {
      token: tokenA,
      method: "POST",
      body: { ...makeAddress("Invalid Address"), phone: { $gt: "" } },
    });
    check(invalidAddress.response.status === 400, "Malformed address values are rejected");

    const cartAAdd = await call(baseUrl, "/cart/items", {
      token: tokenA,
      method: "POST",
      body: { productId: productIds[0], quantity: 1, userId: String(customerIds[1]) },
    });
    const cartBAdd = await call(baseUrl, "/cart/items", {
      token: tokenB,
      method: "POST",
      body: { productId: productIds[0], quantity: 1 },
    });
    const cartA = await call(baseUrl, "/cart", { token: tokenA });
    const cartB = await call(baseUrl, "/cart", { token: tokenB });
    const cartC = await call(baseUrl, "/cart", { token: tokenC });
    check(cartAAdd.response.ok && cartBAdd.response.ok
      && cartA.data.cart.items.length === 1
      && cartB.data.cart.items.length === 1
      && cartC.data.cart.items.length === 0,
    "Carts are isolated by authenticated customer, not submitted user IDs");

    const excessiveQuantity = await call(baseUrl, `/cart/items/${productIds[0]}`, {
      token: tokenA,
      method: "PUT",
      body: { quantity: 2 },
    });
    check(excessiveQuantity.response.status === 409,
      "Cart quantity cannot exceed current product inventory");

    const cartOutOfStock = await call(baseUrl, "/cart/items", {
      token: tokenA,
      method: "POST",
      body: { productId: productIds[2], quantity: 1 },
    });
    check(cartOutOfStock.response.status === 409, "Unavailable products cannot be added to a cart");

    const wishlistAAdd = await call(baseUrl, "/wishlist/items", {
      token: tokenA,
      method: "POST",
      body: { productId: productIds[1], userId: String(customerIds[1]) },
    });
    const wishlistBAdd = await call(baseUrl, "/wishlist/items", {
      token: tokenB,
      method: "POST",
      body: { productId: productIds[2] },
    });
    const wishlistA = await call(baseUrl, "/wishlist?userId=" + customerIds[1], { token: tokenA });
    const wishlistB = await call(baseUrl, "/wishlist", { token: tokenB });
    const wishlistC = await call(baseUrl, "/wishlist", { token: tokenC });
    check(wishlistAAdd.response.ok && wishlistBAdd.response.ok
      && wishlistA.data.wishlist.length === 1
      && wishlistA.data.wishlist[0].id === productIds[1]
      && wishlistB.data.wishlist.length === 1
      && wishlistB.data.wishlist[0].id === productIds[2]
      && wishlistC.data.wishlist.length === 0,
    "Wishlists are private to each authenticated customer");

    const ownOrders = await call(baseUrl, "/checkout/orders", { token: tokenA });
    const crossOrder = await call(baseUrl, `/checkout/orders/${seededOrderIds[0]}`, { token: tokenA });
    const forbiddenOrderWrite = await call(baseUrl, `/checkout/orders/${seededOrderIds[0]}`, {
      token: tokenA,
      method: "PUT",
      body: { orderStatus: "Delivered" },
    });
    check(ownOrders.response.ok && ownOrders.data.orders.length === 0
      && crossOrder.response.status === 404
      && forbiddenOrderWrite.response.status === 404,
    "Orders are owner-scoped and customer status updates are not exposed");

    const crossAddressCheckout = await call(baseUrl, "/checkout/place-order", {
      token: tokenA,
      method: "POST",
      body: {
        idempotencyKey: `security-cross-address-${fixtureTag}-A`,
        addressId: addressB.data.address.id,
      },
    });
    check(crossAddressCheckout.response.status === 404,
      "Checkout rejects another customer's saved address ID");

    const placeOrder = await call(baseUrl, "/checkout/place-order", {
      token: tokenA,
      method: "POST",
      body: {
        idempotencyKey: `security-order-total-${fixtureTag}-A`,
        addressId: addressA.data.address.id,
        customerId: String(customerIds[1]),
        userId: String(customerIds[1]),
        products: [{ productId: productIds[0], price: 0, quantity: 99 }],
        price: 0,
        subtotal: 0,
        totalAmount: 0,
        orderStatus: "Delivered",
        paymentMethod: "Paid",
      },
    });
    createdOrderId = placeOrder.data.order?.orderId;
    check(placeOrder.response.status === 201
      && placeOrder.data.order.customerId === String(customerIds[0])
      && placeOrder.data.order.totalAmount === 125.5
      && placeOrder.data.order.products[0].quantity === 1
      && placeOrder.data.order.orderStatus === "Pending"
      && placeOrder.data.order.paymentMethod === "Cash on Delivery",
    "Order owner, price, totals, quantity, payment method, and status come from trusted server data");

    const unavailableOrder = await call(baseUrl, "/checkout/place-order", {
      token: tokenB,
      method: "POST",
      body: {
        idempotencyKey: `security-out-of-stock-${fixtureTag}-B`,
        addressId: addressB.data.address.id,
        totalAmount: 0,
      },
    });
    check(unavailableOrder.response.status === 409
      && unavailableOrder.data.code === "STOCK_UNAVAILABLE",
    "Checkout rechecks inventory and rejects products made unavailable after carting");

    const productWrite = await call(baseUrl, `/products/${productIds[0]}`, {
      token: tokenA,
      method: "PUT",
      body: { price: 0 },
    });
    const productAfterWrite = await Product.findOne({ id: productIds[0] }).lean();
    check(productWrite.response.status === 405 && productAfterWrite.price === 125.5,
      "Customer product APIs reject price modification");

    const ordersA = await call(baseUrl, "/checkout/orders", { token: tokenA });
    const ordersB = await call(baseUrl, "/checkout/orders", { token: tokenB });
    const ordersC = await call(baseUrl, "/checkout/orders", { token: tokenC });
    check(ordersA.data.orders.length === 1
      && ordersB.data.orders.length === 1
      && ordersC.data.orders.length === 1,
    "Order lists return only each of the three customers' own orders");

    const invalidToken = await call(baseUrl, "/user/me", { authorization: "Bearer not-a-jwt" });
    const malformedBearer = await call(baseUrl, "/user/me", {
      authorization: `Bearer ${tokenA} trailing-data`,
    });
    const expiredToken = jwt.sign(
      { id: String(customerIds[0]), role: "customer" },
      jwtSecret,
      { algorithm: "HS256", expiresIn: -1 }
    );
    const expired = await call(baseUrl, "/user/me", { token: expiredToken });
    const wrongAlgorithm = jwt.sign(
      { id: String(customerIds[0]), role: "customer" },
      jwtSecret,
      { algorithm: "HS384", expiresIn: "5m" }
    );
    const wrongAlgorithmResponse = await call(baseUrl, "/user/me", { token: wrongAlgorithm });
    const noExpiry = jwt.sign({ id: String(customerIds[0]), role: "customer" }, jwtSecret);
    const noExpiryResponse = await call(baseUrl, "/user/me", { token: noExpiry });
    const wrongRole = jwt.sign(
      { id: String(customerIds[0]), role: "admin" },
      jwtSecret,
      { algorithm: "HS256", expiresIn: "5m" }
    );
    const wrongRoleResponse = await call(baseUrl, "/user/me", { token: wrongRole });
    const unauthenticated = await call(baseUrl, "/cart");
    check(invalidToken.response.status === 401
      && malformedBearer.response.status === 401
      && expired.response.status === 401
      && wrongAlgorithmResponse.response.status === 401
      && noExpiryResponse.response.status === 401
      && wrongRoleResponse.response.status === 403
      && unauthenticated.response.status === 401,
    "Protected APIs reject missing, malformed, expired, wrong-algorithm, non-expiring, and wrong-role tokens");

    const changePassword = await call(baseUrl, "/user/change-password", {
      token: tokenC,
      method: "PUT",
      body: {
        currentPassword: "CustomerSecurityPassC1!",
        newPassword: "NewCustomerSecurityPassC2!",
      },
    });
    const changedPasswordProfile = await call(baseUrl, "/user/me", {
      token: changePassword.data.token,
    });
    const stalePasswordToken = await call(baseUrl, "/user/me", { token: tokenC });
    check(changePassword.response.ok
      && changedPasswordProfile.response.ok
      && stalePasswordToken.response.status === 401,
    "Password changes invalidate old customer tokens and issue a valid replacement");

    const loginAfterPasswordChange = await call(baseUrl, "/user/login", {
      method: "POST",
      body: {
        email: customerEmails[2],
        password: "NewCustomerSecurityPassC2!",
      },
    });
    const loginTokenProfile = await call(baseUrl, "/user/me", {
      token: loginAfterPasswordChange.data.token,
    });
    check(loginAfterPasswordChange.response.ok && loginTokenProfile.response.ok,
      "Customer login issues a token with the current token version");

    const logout = await call(baseUrl, "/user/logout", {
      token: tokenB,
      method: "POST",
    });
    const loggedOutProfile = await call(baseUrl, "/user/me", { token: tokenB });
    check(logout.response.ok && loggedOutProfile.response.status === 401,
      "Customer logout invalidates issued tokens server-side");

    const registration = await call(baseUrl, "/user/register", {
      method: "POST",
      body: {
        name: "Security Registered Customer",
        email: registrationEmail,
        password: "RegisteredCustomerPass1!",
        role: "admin",
        permissions: ["admin"],
      },
    });
    const storedRegisteredUser = await User.findOne({ email: registrationEmail }).select("+password");
    check(registration.response.status === 201
      && registration.data.user.role === "customer"
      && !("password" in registration.data.user)
      && storedRegisteredUser.password.startsWith("$2")
      && storedRegisteredUser.password !== "RegisteredCustomerPass1!",
    "Registration ignores role escalation, hashes passwords, and omits passwords from responses");

    const malformedRegistration = await call(baseUrl, "/user/register", {
      method: "POST",
      body: { name: [], email: "security-invalid@example.com", password: "ValidPassword123!" },
    });
    const oversizedPassword = await call(baseUrl, "/user/register", {
      method: "POST",
      body: {
        name: "Oversized Password",
        email: `oversized-${fixtureTag}@example.com`,
        password: "x".repeat(80),
      },
    });
    check(malformedRegistration.response.status === 400 && oversizedPassword.response.status === 400,
      "Malformed and oversized registration inputs are rejected");

    let lastLoginResponse;
    for (let attempt = 0; attempt < 16; attempt += 1) {
      lastLoginResponse = await call(baseUrl, "/user/login", {
        method: "POST",
        body: { email: `missing-${fixtureTag}@example.com`, password: "WrongCustomerPassword1!" },
      });
    }
    check(lastLoginResponse.response.status === 429, "Customer login attempts are rate limited");
  } finally {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await Order.deleteMany({
      _id: { $in: [createdOrderId, ...seededOrderIds].filter(Boolean) },
    });
    await Cart.deleteMany({ user: { $in: customerIds } });
    await Wishlist.deleteMany({ user: { $in: customerIds } });
    await Product.deleteMany({ id: { $in: productIds } });
    await User.deleteMany({ email: { $in: [...customerEmails, registrationEmail] } });
    await mongoose.disconnect();
  }
};

run()
  .then(() => {
    console.log(`\nCustomer security API tests: ${passed} passed, 0 failed.`);
  })
  .catch((error) => {
    console.error(`\nCustomer security API tests failed: ${error.message}`);
    process.exitCode = 1;
  });
