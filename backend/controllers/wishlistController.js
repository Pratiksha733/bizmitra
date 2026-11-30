import { Product } from "../models/Product.js";
import { Wishlist } from "../models/Wishlist.js";
import { CATEGORIES } from "../../src/data/products.js";

const CATEGORY_NAMES = new Set(CATEGORIES.map((category) => category.name));

const parseProductId = (value) => {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) {
    const productId = Number(value);
    if (Number.isSafeInteger(productId) && productId > 0) return productId;
  }
  return null;
};

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (wishlist) return wishlist;

  try {
    return await Wishlist.create({ user: userId, items: [] });
  } catch (error) {
    if (error.code !== 11000) throw error;
    wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) throw error;
    return wishlist;
  }
};

const serializeWishlist = async (wishlist) => {
  if (!wishlist) return [];

  const savedItems = wishlist.items || [];
  const productIds = savedItems.map((item) => item.productId);
  const products = productIds.length
    ? await Product.find({
      id: { $in: productIds },
      isActive: { $ne: false },
    }).lean()
    : [];
  const productsById = new Map(products.map((product) => [product.id, product]));

  return savedItems.map((item) => {
    const product = productsById.get(item.productId);
    const available = Boolean(product && product.inStock && product.stockCount > 0);
    return {
      id: item.productId,
      productId: item.productId,
      name: product?.name || item.productName || "Unavailable product",
      image: product?.image || item.productImage || "",
      price: product?.price ?? item.productPrice,
      originalPrice: product?.originalPrice ?? item.productOriginalPrice ?? null,
      category: product?.category || (CATEGORY_NAMES.has(item.productCategory) ? item.productCategory : ""),
      inStock: available,
      stockCount: product?.stockCount ?? 0,
      available,
      availability: !product
        ? "Product no longer available"
        : available
          ? "In stock"
          : "Out of stock",
    };
  });
};

const sendWishlist = async (res, wishlist, status = 200) =>
  res.status(status).json({
    success: true,
    wishlist: await serializeWishlist(wishlist),
  });

export const getCustomerWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).lean();
    return await sendWishlist(res, wishlist);
  } catch (error) {
    console.error("[Customer Wishlist Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your wishlist.",
    });
  }
};

export const addWishlistItem = async (req, res) => {
  const productId = parseProductId(req.body?.productId);
  if (!productId) {
    return res.status(400).json({
      success: false,
      message: "A valid product ID is required.",
    });
  }

  try {
    const product = await Product.findOne({ id: productId, isActive: { $ne: false } }).lean();
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    await Wishlist.updateOne(
      {
        _id: wishlist._id,
        "items.productId": { $ne: productId },
      },
      {
        $push: {
          items: {
            productId: product.id,
            productName: product.name,
            productImage: product.image,
            productPrice: product.price,
            productOriginalPrice: product.originalPrice ?? null,
            productCategory: product.category,
          },
        },
      }
    );

    const updatedWishlist = await Wishlist.findOne({ user: req.user._id }).lean();
    return await sendWishlist(res, updatedWishlist);
  } catch (error) {
    console.error("[Add Wishlist Item Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add this product to your wishlist.",
    });
  }
};

export const removeWishlistItem = async (req, res) => {
  const productId = parseProductId(req.params.productId);
  if (!productId) {
    return res.status(400).json({
      success: false,
      message: "Product ID is invalid.",
    });
  }

  try {
    await Wishlist.updateOne(
      { user: req.user._id },
      { $pull: { items: { productId } } }
    );
    const wishlist = await Wishlist.findOne({ user: req.user._id }).lean();
    return await sendWishlist(res, wishlist);
  } catch (error) {
    console.error("[Remove Wishlist Item Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove this product from your wishlist.",
    });
  }
};
