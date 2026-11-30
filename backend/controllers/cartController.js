import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";

const getCartForUser = (userId) => Cart.findOne({ user: userId });

const getOrCreateCart = async (userId) => {
  let cart = await getCartForUser(userId);
  if (cart) return cart;

  try {
    cart = await Cart.create({ user: userId, items: [] });
    return cart;
  } catch (error) {
    if (error.code !== 11000) throw error;
    return getCartForUser(userId);
  }
};

const serializeCart = async (cart) => {
  const productIds = cart.items.map((item) => item.productId);
  const products = await Product.find({ id: { $in: productIds } }).lean();
  const productsById = new Map(products.map((product) => [product.id, product]));

  const items = cart.items.flatMap((item) => {
    const product = productsById.get(item.productId);
    if (!product) return [];

    return [{
      product,
      quantity: item.quantity,
      subtotal: product.isActive === false ? 0 : product.price * item.quantity,
    }];
  });

  return {
    items,
    total: items.reduce((total, item) => total + item.subtotal, 0),
    count: items.reduce((count, item) => count + item.quantity, 0),
  };
};

const parsePositiveInteger = (value) => {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    if (Number.isSafeInteger(parsed) && parsed > 0) return parsed;
  }
  return null;
};

const getAvailableProduct = async (productId) => {
  const product = await Product.findOne({ id: productId, isActive: { $ne: false } });
  if (!product) return { error: "Product not found.", status: 404 };
  if (!product.inStock || product.stockCount < 1) {
    return { error: "This product is out of stock.", status: 409 };
  }
  return { product };
};

const sendCart = async (res, cart, status = 200) =>
  res.status(status).json({
    success: true,
    cart: await serializeCart(cart),
  });

export const getCustomerCart = async (req, res) => {
  try {
    const cart = await getCartForUser(req.user._id);
    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: { items: [], total: 0, count: 0 },
      });
    }
    return await sendCart(res, cart);
  } catch (error) {
    console.error("[Customer Cart Fetch Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart.",
    });
  }
};

export const addCartItem = async (req, res) => {
  try {
    const productId = parsePositiveInteger(req.body?.productId);
    const quantity = req.body?.quantity === undefined ? 1 : parsePositiveInteger(req.body.quantity);
    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: "A valid product ID and quantity of at least 1 are required.",
      });
    }

    const { product, error, status } = await getAvailableProduct(productId);
    if (error) return res.status(status).json({ success: false, message: error });

    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find((item) => item.productId === productId);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > product.stockCount) {
      return res.status(409).json({
        success: false,
        message: `Only ${product.stockCount} item(s) are available in stock.`,
      });
    }

    if (existing) {
      existing.quantity = nextQuantity;
      existing.product = product._id;
    } else {
      cart.items.push({ product: product._id, productId, quantity });
    }

    await cart.save();
    return await sendCart(res, cart, 201);
  } catch (error) {
    console.error("[Add Cart Item Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add item to cart.",
    });
  }
};

export const mergeGuestCart = async (req, res) => {
  try {
    const guestItems = req.body?.items;
    if (!Array.isArray(guestItems)) {
      return res.status(400).json({
        success: false,
        message: "Cart items must be provided as an array.",
      });
    }

    const quantities = new Map();
    for (const item of guestItems) {
      const productId = parsePositiveInteger(item?.productId);
      const quantity = parsePositiveInteger(item?.quantity);
      if (!productId || !quantity) {
        return res.status(400).json({
          success: false,
          message: "Guest cart contains an invalid product ID or quantity.",
        });
      }
      const combinedQuantity = (quantities.get(productId) || 0) + quantity;
      if (!Number.isSafeInteger(combinedQuantity)) {
        return res.status(400).json({
          success: false,
          message: "Combined cart quantity exceeds the allowed limit.",
        });
      }
      quantities.set(productId, combinedQuantity);
    }

    const products = await Product.find({
      id: { $in: [...quantities.keys()] },
      isActive: { $ne: false },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));
    const cart = await getOrCreateCart(req.user._id);

    for (const [productId, quantity] of quantities) {
      const product = productsById.get(productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${productId} no longer exists.`,
        });
      }
      if (!product.inStock || product.stockCount < 1) {
        return res.status(409).json({
          success: false,
          message: `${product.name} is out of stock.`,
        });
      }

      const existing = cart.items.find((item) => item.productId === productId);
      const nextQuantity = (existing?.quantity || 0) + quantity;
      if (nextQuantity > product.stockCount) {
        return res.status(409).json({
          success: false,
          message: `Only ${product.stockCount} of ${product.name} are available in stock.`,
        });
      }
    }

    for (const [productId, quantity] of quantities) {
      const product = productsById.get(productId);
      const existing = cart.items.find((item) => item.productId === productId);
      if (existing) {
        existing.quantity += quantity;
        existing.product = product._id;
      } else {
        cart.items.push({ product: product._id, productId, quantity });
      }
    }

    await cart.save();
    return await sendCart(res, cart);
  } catch (error) {
    console.error("[Merge Guest Cart Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to merge guest cart.",
    });
  }
};

export const setCartItemQuantity = async (req, res) => {
  try {
    const productId = parsePositiveInteger(req.params.productId);
    const quantity = parsePositiveInteger(req.body?.quantity);
    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be valid and quantity must be at least 1.",
      });
    }

    const product = await Product.findOne({ id: productId, isActive: { $ne: false } });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }
    const cart = await getCartForUser(req.user._id);
    const item = cart?.items.find((entry) => entry.productId === productId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found in your cart.",
      });
    }
    if (!product.inStock || quantity > product.stockCount) {
      return res.status(409).json({
        success: false,
        message: `Only ${product.stockCount} item(s) are available in stock.`,
      });
    }

    item.quantity = quantity;
    item.product = product._id;
    await cart.save();
    return await sendCart(res, cart);
  } catch (error) {
    console.error("[Update Cart Item Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update cart item.",
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const productId = parsePositiveInteger(req.params.productId);
    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is invalid." });
    }

    const cart = await getCartForUser(req.user._id);
    if (cart) {
      cart.items = cart.items.filter((item) => item.productId !== productId);
      await cart.save();
    }
    return await sendCart(res, cart || { items: [] });
  } catch (error) {
    console.error("[Remove Cart Item Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove cart item.",
    });
  }
};

export const clearCustomerCart = async (req, res) => {
  try {
    const cart = await getCartForUser(req.user._id);
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    return await sendCart(res, cart || { items: [] });
  } catch (error) {
    console.error("[Clear Customer Cart Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to clear cart.",
    });
  }
};
