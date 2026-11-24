// backend/routes/productRoutes.js
import express from "express";
import {
  getProducts,
  getCategories,
  getProductById,
} from "../controllers/productController.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Rate limiter for product browsing
const productReadLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  maxAttempts: 300,
  message: "Too many requests to product catalog. Please slow down.",
});

// Explicitly reject any modification requests through customer product routes (Requirement 13)
router.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return res.status(405).json({
      success: false,
      message: `Method ${req.method} is not allowed on public customer product endpoints.`,
    });
  }
  next();
});

// Public read-only product endpoints
router.get("/", productReadLimiter, getProducts);
router.get("/categories", productReadLimiter, getCategories);
router.get("/:id", productReadLimiter, getProductById);

export default router;
