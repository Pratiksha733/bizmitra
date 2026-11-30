import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";

export const getCheckoutSummary = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        code: "CART_EMPTY",
        message: "Add products to your cart before continuing to checkout.",
      });
    }

    const products = await Product.find({
      id: { $in: cart.items.map((item) => item.productId) },
      isActive: { $ne: false },
    }).lean();
    const productsById = new Map(products.map((product) => [product.id, product]));
    const unavailableItems = [];
    const items = [];

    for (const item of cart.items) {
      const product = productsById.get(item.productId);
      if (!product || !product.inStock || product.stockCount < item.quantity) {
        unavailableItems.push({
          productId: item.productId,
          name: product?.name || "A product in your cart",
          available: product?.inStock ? product.stockCount : 0,
          requested: item.quantity,
        });
        continue;
      }

      items.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      });
    }

    if (unavailableItems.length > 0) {
      return res.status(409).json({
        success: false,
        code: "STOCK_UNAVAILABLE",
        message: "Some items in your cart are no longer available in the requested quantities.",
        unavailableItems,
      });
    }

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    return res.status(200).json({
      success: true,
      summary: {
        items,
        itemCount: items.reduce((count, item) => count + item.quantity, 0),
        subtotal: total,
        total,
        currency: "INR",
      },
    });
  } catch (error) {
    console.error("[Checkout Summary Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify checkout cart.",
    });
  }
};
