// backend/scripts/testProductIntegration.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import express from "express";
import http from "http";
import { connectDB } from "../config/db.js";
import { seedProductsIfEmpty } from "./seedProducts.js";
import productRoutes from "../routes/productRoutes.js";
import { CATEGORIES } from "../../src/data/products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

async function runTests() {
  console.log("====================================================");
  console.log("🧪 BIZMITRA PHASE 4: PRODUCT DATA INTEGRATION TESTS");
  console.log("====================================================\n");

  try {
    // 1. Connect to MongoDB Atlas
    console.log("1️⃣ Connecting to MongoDB Atlas...");
    await connectDB();
    console.log("   ✅ MongoDB Atlas Connected successfully.");

    // 2. Check/Seed product catalog
    console.log("\n2️⃣ Checking product catalog in MongoDB...");
    const count = await seedProductsIfEmpty();
    console.log(`   ✅ Database contains ${count} products.`);
    if (count === 0) {
      throw new Error("No products found or seeded!");
    }

    // 3. Setup temporary local Express test server on ephemeral port
    console.log("\n3️⃣ Setting up test Express server with productRoutes...");
    const app = express();
    app.use(express.json());
    app.use("/api/products", productRoutes);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    const baseUrl = `http://localhost:${port}/api/products`;
    console.log(`   ✅ Test server listening on ${baseUrl}`);

    // Helper fetch wrapper
    const fetchApi = async (url, options = {}) => {
      const res = await fetch(url, options);
      const data = await res.json().catch(() => null);
      return { status: res.status, ok: res.ok, data };
    };

    // 4. Test GET /api/products (All products)
    console.log("\n4️⃣ Testing GET /api/products...");
    const allRes = await fetchApi(`${baseUrl}`);
    if (allRes.status !== 200 || !allRes.data.success || !Array.isArray(allRes.data.products)) {
      throw new Error(`Failed to fetch all products: ${JSON.stringify(allRes)}`);
    }
    console.log(`   ✅ Fetched ${allRes.data.products.length} products. Total count: ${allRes.data.count}`);
    const sampleProduct = allRes.data.products[0];
    console.log(`   Sample product: ID=${sampleProduct.id}, Name="${sampleProduct.name}", Price=₹${sampleProduct.price}, Category="${sampleProduct.category}"`);

    // Verify required fields
    const requiredFields = ["id", "name", "category", "price", "description", "image", "inStock"];
    for (const field of requiredFields) {
      if (sampleProduct[field] === undefined) {
        throw new Error(`Product missing required field '${field}'`);
      }
    }
    console.log("   ✅ All required product fields present (price, description, category, image, inStock).");

    // 5. Test Search Filter
    console.log("\n5️⃣ Testing GET /api/products?search=handmade...");
    const searchRes = await fetchApi(`${baseUrl}?search=handmade`);
    if (searchRes.status !== 200 || !searchRes.data.success) {
      throw new Error(`Search failed: ${JSON.stringify(searchRes)}`);
    }
    if (!searchRes.data.products.some((product) => product.category === "Accessories")) {
      throw new Error("Handmade search did not return any Accessories products.");
    }
    console.log(`   ✅ Search for 'handmade' returned ${searchRes.data.count} accessory products.`);

    // 6. Test Category Filter
    console.log("\n6️⃣ Testing GET /api/products?category=Accessories...");
    const catRes = await fetchApi(`${baseUrl}?category=Accessories`);
    if (catRes.status !== 200 || !catRes.data.success) {
      throw new Error(`Category filter failed: ${JSON.stringify(catRes)}`);
    }
    console.log(`   ✅ Category 'Accessories' returned ${catRes.data.count} products.`);
    const invalidCat = catRes.data.products.find((product) => product.category !== "Accessories");
    if (invalidCat) {
      throw new Error(`Non-Accessories product found: ${invalidCat.name} (${invalidCat.category})`);
    }
    if (!catRes.data.products.some((product) => product.name.toLowerCase().includes("handmade"))) {
      throw new Error("Accessories category is missing handmade products.");
    }
    console.log("   ✅ Accessories filtering includes handmade products.");

    // 7. Test Price Filter & Sorting
    console.log("\n7️⃣ Testing GET /api/products?maxPrice=3000&sort=price-low...");
    const priceRes = await fetchApi(`${baseUrl}?maxPrice=3000&sort=price-low`);
    if (priceRes.status !== 200 || !priceRes.data.success) {
      throw new Error(`Price filter failed: ${JSON.stringify(priceRes)}`);
    }
    console.log(`   ✅ maxPrice=3000 & sort=price-low returned ${priceRes.data.count} products.`);
    const overPrice = priceRes.data.products.find(p => p.price > 3000);
    if (overPrice) {
      throw new Error(`Overpriced item found: ${overPrice.name} at ₹${overPrice.price}`);
    }
    // Check ascending order
    for (let i = 1; i < priceRes.data.products.length; i++) {
      if (priceRes.data.products[i].price < priceRes.data.products[i - 1].price) {
        throw new Error("Products not sorted in ascending order of price");
      }
    }
    console.log("   ✅ Price filter ($lte: 3000) and sort=price-low correctly verified.");

    // 8. Test Single Product by numeric ID and by _id
    console.log("\n8️⃣ Testing GET /api/products/:id (numeric and _id)...");
    const numericRes = await fetchApi(`${baseUrl}/${sampleProduct.id}`);
    if (numericRes.status !== 200 || !numericRes.data.success || numericRes.data.product.id !== sampleProduct.id) {
      throw new Error(`Failed to retrieve product by numeric ID ${sampleProduct.id}: ${JSON.stringify(numericRes)}`);
    }
    console.log(`   ✅ Numeric ID lookup succeeded: "${numericRes.data.product.name}"`);

    const mongoId = numericRes.data.product._id;
    const mongoRes = await fetchApi(`${baseUrl}/${mongoId}`);
    if (mongoRes.status !== 200 || !mongoRes.data.success || mongoRes.data.product._id !== mongoId) {
      throw new Error(`Failed to retrieve product by _id ${mongoId}: ${JSON.stringify(mongoRes)}`);
    }
    console.log(`   ✅ MongoDB _id lookup succeeded: "${mongoRes.data.product.name}"`);

    // Test non-existent ID
    const notFoundRes = await fetchApi(`${baseUrl}/999999`);
    if (notFoundRes.status !== 404 || notFoundRes.data.success) {
      throw new Error(`Expected 404 for non-existent product ID, got ${notFoundRes.status}`);
    }
    console.log("   ✅ Non-existent product ID properly returned 404 Not Found.");

    // 9. Test GET /api/products/categories
    console.log("\n9️⃣ Testing GET /api/products/categories...");
    const categoriesRes = await fetchApi(`${baseUrl}/categories`);
    if (categoriesRes.status !== 200 || !categoriesRes.data.success || !Array.isArray(categoriesRes.data.categories)) {
      throw new Error(`Failed to retrieve categories: ${JSON.stringify(categoriesRes)}`);
    }
    console.log(`   ✅ Fetched ${categoriesRes.data.categories.length} categories with dynamic item counts:`);
    for (const cat of categoriesRes.data.categories) {
      if (!CATEGORIES.some((category) => category.name === cat.name)) {
        throw new Error(`Unexpected category returned: ${cat.name}`);
      }
      const liveCount = allRes.data.products.filter((product) => product.category === cat.name).length;
      if (cat.itemCount !== liveCount) {
        throw new Error(`Category count for ${cat.name} should be ${liveCount}, got ${cat.itemCount}.`);
      }
      console.log(`      - ${cat.name}: ${cat.itemCount} items`);
    }

    // 10. Security: Test HTTP 405 Method Not Allowed on customer-side mutations
    console.log("\n🔟 Testing Security: Mutating product via POST/PUT/DELETE...");
    const postRes = await fetchApi(`${baseUrl}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Hacked Product", price: 10 }),
    });
    if (postRes.status !== 405) {
      throw new Error(`Security violation: POST returned status ${postRes.status} instead of 405!`);
    }
    console.log(`   ✅ POST /api/products rejected with 405 Method Not Allowed (${postRes.data.message})`);

    const deleteRes = await fetchApi(`${baseUrl}/${sampleProduct.id}`, { method: "DELETE" });
    if (deleteRes.status !== 405) {
      throw new Error(`Security violation: DELETE returned status ${deleteRes.status} instead of 405!`);
    }
    console.log(`   ✅ DELETE /api/products/:id rejected with 405 Method Not Allowed (${deleteRes.data.message})`);

    // Clean up
    server.close();
    await mongoose.connection.close();
    console.log("\n====================================================");
    console.log("🎉 ALL PHASE 4 INTEGRATION TESTS PASSED SUCCESSFULLY!");
    console.log("====================================================");
  } catch (error) {
    console.error("\n❌ TEST SUITE FAILED:", error);
    process.exit(1);
  }
}

runTests();
