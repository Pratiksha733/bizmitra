// backend/scripts/seedProducts.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "../config/db.js";
import { Product } from "../models/Product.js";
import { PRODUCTS } from "../../src/data/products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

export async function seedProductsIfEmpty(force = false) {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Demo product seeding is disabled in production.");
    }

    const count = await Product.countDocuments();
    if (count > 0 && !force) {
      console.log(`[BizMitra] Product catalog already seeded with ${count} items.`);
      return count;
    }

    if (force) {
      await Product.deleteMany({});
      console.log("[BizMitra] Cleared existing products for re-seeding.");
    }

    console.log(`[BizMitra] Seeding ${PRODUCTS.length} products into MongoDB Atlas (bizmitra.products)...`);
    
    // Format products ensuring compatibility
    const docs = PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      discount: p.discount || 0,
      rating: p.rating || 4.5,
      reviewsCount: p.reviewsCount || 0,
      image: p.image,
      images: p.images || [p.image],
      description: p.description,
      features: p.features || [],
      specifications: p.specifications || {},
      inStock: p.inStock !== false,
      stockCount: p.stockCount !== undefined ? p.stockCount : (p.inStock !== false ? 25 : 0),
      isFeatured: !!p.isFeatured,
      isBestSeller: !!p.isBestSeller,
      isRecentlyAdded: !!p.isRecentlyAdded,
    }));

    await Product.insertMany(docs);
    console.log(`[BizMitra] Successfully seeded ${docs.length} products into MongoDB Atlas!`);
    return docs.length;
  } catch (err) {
    console.error("[BizMitra] Error seeding products:", err.message);
    throw err;
  }
}

// If executed directly from command line
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const force = process.argv.includes("--force");
  connectDB()
    .then(() => seedProductsIfEmpty(force))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
