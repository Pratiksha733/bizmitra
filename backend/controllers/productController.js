// backend/controllers/productController.js
import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { CATEGORIES } from "../../src/data/products.js";

const CATEGORY_NAMES = CATEGORIES.map((category) => category.name);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * @route   GET /api/products
 * @desc    Fetch products with search, category filtering, price filtering, and sorting
 * @access  Public
 */
export const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      filter,
      maxPrice,
      inStock,
      onlySale,
      sort = "featured",
      limit,
    } = req.query;

    const query = {
      isActive: { $ne: false },
      category: { $in: CATEGORY_NAMES },
    };

    if (search !== undefined && (typeof search !== "string" || search.length > 100)) {
      return res.status(400).json({ success: false, message: "Search text must be at most 100 characters." });
    }
    if (category !== undefined && (typeof category !== "string" || category.length > 80)) {
      return res.status(400).json({ success: false, message: "Category filter is invalid." });
    }
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { name: regex },
        { category: regex },
        { description: regex },
      ];
    }

    // 2. Category Filter
    if (category && category.trim() && category.toLowerCase() !== "all") {
      const selectedCategory = CATEGORIES.find(
        (item) => item.name.toLowerCase() === category.trim().toLowerCase(),
      );
      query.category = selectedCategory
        ? new RegExp(`^${escapeRegex(selectedCategory.name)}$`, "i")
        : { $in: [] };
    }

    // 3. Price Filter
    if (maxPrice !== undefined) {
      if (typeof maxPrice !== "string" && typeof maxPrice !== "number") {
        return res.status(400).json({ success: false, message: "Maximum price must be a non-negative number." });
      }
      const parsedMaxPrice = Number(maxPrice);
      if (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0) {
        return res.status(400).json({ success: false, message: "Maximum price must be a non-negative number." });
      }
      query.price = { $lte: parsedMaxPrice };
    }

    // 4. Stock Availability Filter
    if (inStock !== undefined && !["true", "false", true, false].includes(inStock)) {
      return res.status(400).json({ success: false, message: "Stock filter must be true or false." });
    }
    if (inStock === "true" || inStock === true) {
      query.inStock = true;
    }

    // 5. Special Filter (Sale / Featured / Best Seller / New)
    if (onlySale !== undefined && !["true", "false", true, false].includes(onlySale)) {
      return res.status(400).json({ success: false, message: "Sale filter must be true or false." });
    }
    if (filter !== undefined && !["sale", "featured", "bestseller", "new"].includes(filter)) {
      return res.status(400).json({ success: false, message: "Product filter is invalid." });
    }
    if (!["featured", "price-low", "price-high", "rating", "newest"].includes(sort)) {
      return res.status(400).json({ success: false, message: "Product sort is invalid." });
    }
    if (onlySale === "true" || onlySale === true || filter === "sale") {
      query.discount = { $gt: 0 };
    } else if (filter === "featured") {
      query.isFeatured = true;
    } else if (filter === "bestseller") {
      query.isBestSeller = true;
    } else if (filter === "new") {
      query.isRecentlyAdded = true;
    }

    // 6. Sorting Pipeline
    let sortOptions = {};
    switch (sort) {
      case "price-low":
        sortOptions = { price: 1 };
        break;
      case "price-high":
        sortOptions = { price: -1 };
        break;
      case "rating":
        sortOptions = { rating: -1 };
        break;
      case "newest":
        sortOptions = { isRecentlyAdded: -1, createdAt: -1 };
        break;
      case "featured":
      default:
        sortOptions = { isFeatured: -1, rating: -1 };
        break;
    }

    let productQuery = Product.find(query).sort(sortOptions);

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isSafeInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
        return res.status(400).json({ success: false, message: "Product limit must be between 1 and 100." });
      }
      productQuery = productQuery.limit(parsedLimit);
    }

    const products = await productQuery.lean();

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("[Product List Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products.",
    });
  }
};

/**
 * @route   GET /api/products/categories
 * @desc    Fetch categories with live item counts calculated from MongoDB
 * @access  Public
 */
export const getCategories = async (req, res) => {
  try {
    // Calculate live counts per category from the database
    const categoryCounts = await Product.aggregate([
      {
        $match: {
          isActive: { $ne: false },
          category: { $in: CATEGORY_NAMES },
        },
      },
      {
        $group: {
          _id: { $toLower: "$category" },
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = {};
    categoryCounts.forEach((c) => {
      countMap[c._id] = c.count;
    });

    const categories = CATEGORIES.map((cat) => ({
      ...cat,
      itemCount: countMap[cat.name.toLowerCase()] || 0,
    }));

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("[Product Categories Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
    });
  }
};

/**
 * @route   GET /api/products/:id
 * @desc    Fetch a single product by numeric id or MongoDB _id
 * @access  Public
 */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    let query = {};
    if (/^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0) {
      query = { id: Number(id) };
    } else if (mongoose.isObjectIdOrHexString(id)) {
      query = { _id: id };
    } else {
      return res.status(400).json({ success: false, message: "Product ID is invalid." });
    }

    const product = await Product.findOne({
      ...query,
      isActive: { $ne: false },
      category: { $in: CATEGORY_NAMES },
    }).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("[Product Details Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details.",
    });
  }
};
