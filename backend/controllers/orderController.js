import crypto from "node:crypto";
import mongoose from "mongoose";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { validateDeliveryAddress } from "./addressController.js";

class OrderPlacementError extends Error {
  constructor(status, code, message, details = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const serializeOrder = (order, productImages = new Map()) => ({
  orderId: String(order._id),
  orderNumber: order.orderNumber,
  customerId: String(order.customerId),
  customerName: order.customerName,
  products: order.products.map((item) => ({
    productId: item.productId,
    productName: item.productName,
    productImage: item.productImage || productImages.get(item.productId) || "",
    productPrice: item.productPrice,
    quantity: item.quantity,
    subtotal: item.subtotal,
  })),
  subtotal: order.subtotal,
  totalAmount: order.totalAmount,
  deliveryAddress: {
    fullName: order.deliveryAddress.fullName,
    phone: order.deliveryAddress.phone,
    house: order.deliveryAddress.house,
    street: order.deliveryAddress.street,
    city: order.deliveryAddress.city,
    state: order.deliveryAddress.state,
    pincode: order.deliveryAddress.pincode,
    instructions: order.deliveryAddress.instructions || "",
  },
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  orderStatus: order.orderStatus,
  orderDate: order.orderDate,
});

const serializeOrders = async (orders) => {
  const productIds = [...new Set(orders.flatMap((order) => order.products.map((item) => item.productId)))];
  const products = productIds.length
    ? await Product.find({ id: { $in: productIds } }).select("id image").lean()
    : [];
  const productImages = new Map(products.map((product) => [product.id, product.image]));
  return orders.map((order) => serializeOrder(order, productImages));
};

const getAddressSnapshot = async (req, session) => {
  const user = await User.findById(req.user._id).session(session);
  if (!user) {
    throw new OrderPlacementError(404, "CUSTOMER_NOT_FOUND", "Customer account not found.");
  }

  const { addressId, deliveryAddress, instructions } = req.body || {};
  let source;
  if (typeof addressId === "string" && addressId) {
    const savedAddress = user.addresses.id(addressId);
    if (savedAddress) {
      source = {
        fullName: savedAddress.fullName,
        phone: savedAddress.phone,
        house: savedAddress.house,
        street: savedAddress.street,
        city: savedAddress.city,
        state: savedAddress.state,
        pincode: savedAddress.pincode,
        instructions: typeof instructions === "string" ? instructions : savedAddress.instructions,
      };
    } else if (addressId === "legacy-profile-address") {
      source = {
        fullName: user.name,
        phone: user.phone,
        house: "",
        street: user.address?.street,
        city: user.address?.city,
        state: user.address?.state,
        pincode: user.address?.pincode,
        instructions,
      };
    } else {
      throw new OrderPlacementError(404, "ADDRESS_NOT_FOUND", "Selected delivery address was not found.");
    }
  } else if (deliveryAddress && typeof deliveryAddress === "object") {
    source = deliveryAddress;
  } else {
    throw new OrderPlacementError(400, "ADDRESS_REQUIRED", "Select or provide a delivery address.");
  }

  const validation = validateDeliveryAddress(source);
  if (validation.error) {
    throw new OrderPlacementError(400, "INVALID_ADDRESS", validation.error);
  }
  return { user, address: validation.address };
};

const getCartQuantities = (cart) => {
  const quantities = new Map();
  for (const item of cart.items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    if (!Number.isSafeInteger(productId) || productId < 1 || !Number.isSafeInteger(quantity) || quantity < 1) {
      throw new OrderPlacementError(
        400,
        "INVALID_QUANTITY",
        "Your cart contains an invalid product or quantity. Review your cart and try again."
      );
    }

    const combined = (quantities.get(productId) || 0) + quantity;
    if (!Number.isSafeInteger(combined)) {
      throw new OrderPlacementError(400, "INVALID_QUANTITY", "Cart quantities exceed the allowed limit.");
    }
    quantities.set(productId, combined);
  }
  return quantities;
};

const createOrderNumber = () =>
  `BM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

export const placeCustomerOrder = async (req, res) => {
  const idempotencyKey = req.body?.idempotencyKey;
  if (typeof idempotencyKey !== "string" || !/^[a-zA-Z0-9:_-]{16,128}$/.test(idempotencyKey)) {
    return res.status(400).json({
      success: false,
      code: "INVALID_REQUEST_KEY",
      message: "A valid order request key is required. Please retry placing your order.",
    });
  }

  let session;
  let order;
  let replayed = false;
  try {
    await Order.init();
    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      order = null;
      replayed = false;
      const existingOrder = await Order.findOne({
        customerId: req.user._id,
        idempotencyKey,
      }).session(session);
      if (existingOrder) {
        order = existingOrder;
        replayed = true;
        return;
      }

      const { user, address } = await getAddressSnapshot(req, session);
      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      if (!cart || cart.items.length === 0) {
        throw new OrderPlacementError(
          400,
          "CART_EMPTY",
          "Your cart is empty. Add products before placing an order."
        );
      }

      const quantities = getCartQuantities(cart);
      const products = await Product.find({
        id: { $in: [...quantities.keys()] },
        isActive: { $ne: false },
      }).session(session).lean();
      const productsById = new Map(products.map((product) => [product.id, product]));
      const unavailableItems = [];
      const orderProducts = [];

      for (const [productId, quantity] of quantities) {
        const product = productsById.get(productId);
        if (!product || !product.inStock || product.stockCount < quantity) {
          unavailableItems.push({
            productId,
            name: product?.name || "A product in your cart",
            available: product?.inStock ? product.stockCount : 0,
            requested: quantity,
          });
          continue;
        }

        orderProducts.push({
          productId: product.id,
          productName: product.name,
          productImage: product.image,
          productPrice: product.price,
          quantity,
          subtotal: product.price * quantity,
        });
      }

      if (unavailableItems.length > 0) {
        throw new OrderPlacementError(
          409,
          "STOCK_UNAVAILABLE",
          "Some products are no longer available in the requested quantities.",
          { unavailableItems }
        );
      }

      const totalAmount = orderProducts.reduce((total, item) => total + item.subtotal, 0);
      order = new Order({
        customerId: req.user._id,
        customerName: user.name,
        customerEmail: user.email,
        orderNumber: createOrderNumber(),
        idempotencyKey,
        products: orderProducts,
        subtotal: totalAmount,
        totalAmount,
        deliveryAddress: address,
        paymentMethod: "Cash on Delivery",
        paymentStatus: "Pending",
        orderStatus: "Pending",
        orderDate: new Date(),
      });
      await order.save({ session });

      for (const [productId, quantity] of quantities) {
        const product = productsById.get(productId);
        const update = { $inc: { stockCount: -quantity } };
        if (product.stockCount === quantity) update.$set = { inStock: false };

        const stockUpdate = await Product.updateOne(
          {
            id: productId,
            isActive: { $ne: false },
            inStock: true,
            stockCount: { $gte: quantity },
          },
          update,
          { session }
        );
        if (stockUpdate.matchedCount !== 1) {
          throw new OrderPlacementError(
            409,
            "STOCK_UNAVAILABLE",
            "Stock changed while placing your order. Please review your cart and try again.",
            {
              unavailableItems: [{
                productId,
                name: product.name,
                requested: quantity,
              }],
            }
          );
        }
      }

      const cartDelete = await Cart.deleteOne(
        { _id: cart._id, user: req.user._id },
        { session }
      );
      if (cartDelete.deletedCount !== 1) {
        throw new OrderPlacementError(
          409,
          "CART_CHANGED",
          "Your cart changed while placing the order. Please review it and try again."
        );
      }
    });

    return res.status(replayed ? 200 : 201).json({
      success: true,
      replayed,
      order: serializeOrder(order),
    });
  } catch (error) {
    if (error.code === 11000) {
      const existingOrder = await Order.findOne({
        customerId: req.user._id,
        idempotencyKey,
      });
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          replayed: true,
          order: serializeOrder(existingOrder),
        });
      }
    }

    if (error instanceof OrderPlacementError) {
      return res.status(error.status).json({
        success: false,
        code: error.code,
        message: error.message,
        ...error.details,
      });
    }

    console.error("[Order Placement Error]:", error);
    return res.status(500).json({
      success: false,
      code: "ORDER_PLACEMENT_FAILED",
      message: "We could not place your order. Your cart has not been cleared; please try again.",
    });
  } finally {
    if (session) await session.endSession();
  }
};

export const getCustomerOrderConfirmation = async (req, res) => {
  try {
    const order = await Order.findOne({
      customerId: req.user._id,
      orderNumber: req.params.orderNumber,
    });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order confirmation not found for this customer.",
      });
    }
    const [serializedOrder] = await serializeOrders([order]);
    return res.status(200).json({ success: true, order: serializedOrder });
  } catch (error) {
    console.error("[Order Confirmation Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order confirmation.",
    });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .sort({ orderDate: -1, _id: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      orders: await serializeOrders(orders),
    });
  } catch (error) {
    console.error("[Customer Orders Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your orders.",
    });
  }
};

export const getCustomerOrderDetails = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(404).json({
      success: false,
      message: "Order not found.",
    });
  }

  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      customerId: req.user._id,
    }).lean();
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }
    const [serializedOrder] = await serializeOrders([order]);
    return res.status(200).json({ success: true, order: serializedOrder });
  } catch (error) {
    console.error("[Customer Order Details Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch this order.",
    });
  }
};
