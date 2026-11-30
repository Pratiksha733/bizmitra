import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Product } from "../models/Product.js";
import { PRODUCTS } from "../../src/data/products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

const archivePattern = /^\s*(electronics|home\s*&\s*kitchen|beauty\s*&\s*personal\s+care)\s*$/i;
const handmadeAccessories = PRODUCTS.filter(
  (product) => product.category === "Accessories" && product.badge === "Handmade",
);

const toProductDocument = (product) => ({
  id: product.id,
  name: product.name,
  category: product.category,
  price: product.price,
  originalPrice: product.originalPrice,
  discount: product.discount,
  rating: product.rating,
  reviewsCount: product.reviewsCount,
  image: product.image,
  images: product.images,
  description: product.description,
  features: product.features,
  specifications: product.specifications,
  inStock: product.inStock,
  stockCount: product.stockCount,
  isFeatured: product.isFeatured,
  isBestSeller: product.isBestSeller,
  isRecentlyAdded: product.isRecentlyAdded,
  isActive: true,
});

try {
  await connectDB();
  const archived = await Product.updateMany(
    { category: { $regex: archivePattern }, isActive: { $ne: false } },
    { $set: { isActive: false } },
  );
  const inserted = await Promise.all(handmadeAccessories.map((product) =>
    Product.updateOne(
      { id: product.id },
      { $setOnInsert: toProductDocument(product) },
      { upsert: true },
    ),
  ));
  const insertedCount = inserted.reduce((count, result) => count + result.upsertedCount, 0);
  console.log(`Archived ${archived.modifiedCount} products and added ${insertedCount} handmade accessories.`);
} catch (error) {
  console.error("[Catalog Category Migration Error]:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
