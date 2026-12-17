import assert from "node:assert/strict";
import crypto from "node:crypto";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Product } from "../models/Product.js";
import { Cart } from "../models/Cart.js";
import { User } from "../models/User.js";
import cartRoutes from "../routes/cartRoutes.js";
import wishlistRoutes from "../routes/wishlistRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

const jwtSecret = process.env.JWT_SECRET;
const fixtureIdA = new mongoose.Types.ObjectId();
const fixtureIdB = new mongoose.Types.ObjectId();
const productIds = Array.from({ length: 5 }, () => crypto.randomInt(1000000000, 2000000000));
const fixtureTag = `${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
let passed = 0;
let server;

const check = (condition, name) => {
  assert.ok(condition, name);
  console.log(`  [PASS] ${name}`);
  passed += 1;
};

const makeProduct = (id, name, inStock = true, stockCount = 8) => ({
  id,
  name,
  category: "Accessories",
  price: 250,
  originalPrice: 300,
  image: `https://example.com/${id}.jpg`,
  description: "Temporary customer wishlist integration test product.",
  inStock,
  stockCount,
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
    throw new Error("A configured MongoDB URI and 32-byte JWT secret are required for wishlist API tests.");
  }
  await mongoose.connect(mongoUri, {
    dbName: "bizmitra",
    serverSelectionTimeoutMS: 10000,
  });

  try {
    await User.create([
      {
        _id: fixtureIdA,
        name: "Wishlist Test Customer A",
        email: `wishlist-a-${fixtureTag}@example.com`,
        password: "WishlistIsolationPassA1!",
      },
      {
        _id: fixtureIdB,
        name: "Wishlist Test Customer B",
        email: `wishlist-b-${fixtureTag}@example.com`,
        password: "WishlistIsolationPassB1!",
      },
    ]);
    await Product.create([
      makeProduct(productIds[0], "Wishlist Test Product A"),
      makeProduct(productIds[1], "Wishlist Test Product B"),
      makeProduct(productIds[2], "Wishlist Test Out of Stock Product", false, 0),
      makeProduct(productIds[3], "Wishlist Test Deleted Product"),
      makeProduct(productIds[4], "Wishlist Test Archived Product"),
    ]);

    const app = express();
    app.use(express.json());
    app.use("/api/cart", cartRoutes);
    app.use("/api/wishlist", wishlistRoutes);
    app.use((req, res) => res.status(404).json({
      success: false,
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    }));
    server = await new Promise((resolve, reject) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
      instance.once("error", reject);
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}/api/wishlist`;
    const cartUrl = `http://127.0.0.1:${server.address().port}/api/cart`;
    const tokenA = jwt.sign({ id: String(fixtureIdA), role: "customer" }, jwtSecret, { expiresIn: "5m" });
    const tokenB = jwt.sign({ id: String(fixtureIdB), role: "customer" }, jwtSecret, { expiresIn: "5m" });

    await requestJson(baseUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[0], customerId: String(fixtureIdB) }),
    });
    const duplicateAdd = await requestJson(baseUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[0] }),
    });
    check(duplicateAdd.response.ok
      && duplicateAdd.data.wishlist.filter((item) => item.id === productIds[0]).length === 1,
    "Repeated add requests do not create duplicate wishlist entries");

    await requestJson(baseUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[2] }),
    });
    await requestJson(baseUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[3] }),
    });
    await requestJson(baseUrl, "/items", tokenB, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[1] }),
    });
    await Product.deleteOne({ id: productIds[3] });

    const accountA = await requestJson(baseUrl, "", tokenA);
    const accountB = await requestJson(baseUrl, "", tokenB);
    check(accountA.response.ok && accountA.data.wishlist.length === 3
      && accountA.data.wishlist.every((item) => item.id !== productIds[1]),
    "Account A sees only Account A's saved products");
    check(accountB.response.ok && accountB.data.wishlist.length === 1
      && accountB.data.wishlist[0].id === productIds[1],
    "Account B sees only Account B's saved products");

    const availableProduct = accountA.data.wishlist.find((item) => item.id === productIds[0]);
    check(availableProduct && availableProduct.name === "Wishlist Test Product A"
      && availableProduct.image.includes(`${productIds[0]}.jpg`)
      && availableProduct.price === 250 && availableProduct.available,
    "Wishlist items include current product image, name, price, and availability");

    const outOfStock = accountA.data.wishlist.find((item) => item.id === productIds[2]);
    check(outOfStock && !outOfStock.available && outOfStock.availability === "Out of stock",
      "Out-of-stock products remain visible and are marked unavailable");

    const deletedProduct = accountA.data.wishlist.find((item) => item.id === productIds[3]);
    check(deletedProduct && !deletedProduct.available
      && deletedProduct.availability === "Product no longer available"
      && deletedProduct.name === "Wishlist Test Deleted Product"
      && deletedProduct.image !== "",
    "Deleted products retain their saved details and can still be removed");

    const refreshedAccountA = await requestJson(
      baseUrl,
      "",
      jwt.sign({ id: String(fixtureIdA), role: "customer" }, jwtSecret, { expiresIn: "5m" })
    );
    check(refreshedAccountA.response.ok && refreshedAccountA.data.wishlist.length === 3,
      "Account A's wishlist persists across a fresh authenticated session");

    const accountBRemoveA = await requestJson(baseUrl, `/items/${productIds[0]}`, tokenB, {
      method: "DELETE",
    });
    const accountAAfterBRequest = await requestJson(baseUrl, "", tokenA);
    check(accountBRemoveA.response.ok && accountBRemoveA.data.wishlist.length === 1
      && accountAAfterBRequest.data.wishlist.length === 3,
    "Account B cannot remove or change Account A's wishlist items");

    const removeDeletedProduct = await requestJson(baseUrl, `/items/${productIds[3]}`, tokenA, {
      method: "DELETE",
    });
    check(removeDeletedProduct.response.ok && removeDeletedProduct.data.wishlist.length === 2,
      "Customers can remove deleted products from their own wishlist");

    const addToCart = await requestJson(cartUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[0], quantity: 1 }),
    });
    const removeMovedProduct = await requestJson(baseUrl, `/items/${productIds[0]}`, tokenA, {
      method: "DELETE",
    });
    const accountACart = await requestJson(cartUrl, "", tokenA);
    const accountBCart = await requestJson(cartUrl, "", tokenB);
    check(addToCart.response.ok && accountACart.data.cart.items.length === 1
      && removeMovedProduct.data.wishlist.length === 1,
    "A product moves to Account A's cart and is removed from Account A's wishlist");
    check(accountBCart.response.ok && accountBCart.data.cart.items.length === 0,
      "Moving a wishlist item does not affect Account B's cart");

    const unavailableCartAdd = await requestJson(cartUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[2], quantity: 1 }),
    });
    check(unavailableCartAdd.response.status === 409,
      "An out-of-stock wishlist product cannot be moved into the cart");

    await requestJson(cartUrl, `/items/${productIds[0]}`, tokenA, { method: "DELETE" });
    await requestJson(cartUrl, "/items", tokenA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productIds[4], quantity: 1 }),
    });
    await Product.updateOne({ id: productIds[4] }, { $set: { isActive: false } });
    const archivedCart = await requestJson(cartUrl, "", tokenA);
    const archivedCartItem = archivedCart.data.cart.items.find((item) => item.product.id === productIds[4]);
    check(archivedCartItem?.product.isActive === false && archivedCartItem.subtotal === 0,
      "Archived products remain visible in existing carts as unavailable and are excluded from totals");
    const removeArchivedProduct = await requestJson(cartUrl, `/items/${productIds[4]}`, tokenA, {
      method: "DELETE",
    });
    check(removeArchivedProduct.response.ok && removeArchivedProduct.data.cart.items.length === 0,
      "Customers can remove archived products from existing carts");

    const unauthenticated = await requestJson(baseUrl, "");
    check(unauthenticated.response.status === 401, "Unauthenticated wishlist access is rejected");
  } finally {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await Cart.deleteMany({ user: { $in: [fixtureIdA, fixtureIdB] } });
    await Product.deleteMany({ id: { $in: productIds } });
    await User.deleteMany({ _id: { $in: [fixtureIdA, fixtureIdB] } });
    await mongoose.disconnect();
  }
};

run()
  .then(() => {
    console.log(`\nCustomer wishlist API tests: ${passed} passed, 0 failed.`);
  })
  .catch((error) => {
    console.error(`\nCustomer wishlist API tests failed: ${error.message}`);
    process.exitCode = 1;
  });
