import mongoose from "mongoose";
import { Order, ORDER_STATUSES } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { CATEGORIES } from "../../src/data/products.js";

const REVENUE_MATCH = {
  paymentStatus: "Paid",
  orderStatus: { $ne: "Cancelled" },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPagination = (query) => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 20 : Number(query.limit);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    return null;
  }
  return { page, limit, skip: (page - 1) * limit };
};

const getSearch = (value) => {
  if (value === undefined) return "";
  if (typeof value !== "string" || value.length > 100) return null;
  return value.trim();
};

const serializeOrder = (order) => ({
  orderId: String(order._id),
  orderNumber: order.orderNumber,
  customerId: String(order.customerId),
  customerName: order.customerName,
  customerEmail: order.customerEmail,
  orderDate: order.orderDate,
  products: order.products.map((product) => ({
    productId: product.productId,
    productName: product.productName,
    productImage: product.productImage || "",
    productPrice: product.productPrice,
    quantity: product.quantity,
    subtotal: product.subtotal,
  })),
  subtotal: order.subtotal,
  totalAmount: order.totalAmount,
  deliveryAddress: order.deliveryAddress,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  orderStatus: order.orderStatus,
});

const serializeCustomer = (user, aggregate = {}) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  registrationDate: user.createdAt,
  accountStatus: "Active",
  totalOrders: aggregate.totalOrders || 0,
  totalSpending: aggregate.totalSpending || 0,
});

const getOrderAggregates = async (customerIds) => {
  if (customerIds.length === 0) return new Map();
  const aggregates = await Order.aggregate([
    { $match: { customerId: { $in: customerIds } } },
    {
      $group: {
        _id: "$customerId",
        totalOrders: { $sum: 1 },
        totalSpending: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$paymentStatus", "Paid"] },
                  { $ne: ["$orderStatus", "Cancelled"] },
                ],
              },
              "$totalAmount",
              0,
            ],
          },
        },
      },
    },
  ]);
  return new Map(aggregates.map((item) => [String(item._id), item]));
};

const CATEGORY_NAMES = CATEGORIES.map((category) => category.name);

const getCategoriesWithCounts = async () => {
  const counts = await Product.aggregate([
    {
      $match: {
        isActive: { $ne: false },
        category: { $in: CATEGORY_NAMES },
      },
    },
    {
      $group: {
        _id: "$category",
        productCount: { $sum: 1 },
      },
    },
  ]);
  const countMap = new Map(counts.map(({ _id, productCount }) => [_id, productCount]));
  return CATEGORIES.map((category) => ({
    name: category.name,
    productCount: countMap.get(category.name) || 0,
  }));
};

export const getAdminDashboard = async (_req, res) => {
  try {
    const [totalProducts, totalCustomers, totalOrders, revenueRows, categories, recentOrders] = await Promise.all([
      Product.countDocuments({
        isActive: { $ne: false },
        category: { $in: CATEGORY_NAMES },
      }),
      User.countDocuments({ role: "customer" }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: REVENUE_MATCH },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      getCategoriesWithCounts(),
      Order.find()
        .sort({ orderDate: -1, _id: -1 })
        .limit(5)
        .select("orderNumber customerId customerName customerEmail orderDate paymentMethod paymentStatus orderStatus totalAmount products")
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      revenueDefinition: "Sum of Paid orders excluding Cancelled orders; Pending COD, Failed, and Refunded payments are excluded.",
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalRevenue: revenueRows[0]?.total || 0,
      },
      categories,
      recentOrders: recentOrders.map(serializeOrder),
    });
  } catch (error) {
    console.error("[Admin Dashboard Query Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to load dashboard data." });
  }
};

export const getAdminCustomers = async (req, res) => {
  const pagination = getPagination(req.query);
  const search = getSearch(req.query.search);
  if (!pagination || search === null) {
    return res.status(400).json({ success: false, message: "Invalid customer search or pagination parameters." });
  }

  const query = { role: "customer" };
  if (search) {
    const expression = new RegExp(escapeRegex(search), "i");
    query.$or = [{ name: expression }, { email: expression }];
  }

  try {
    const [total, users] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select("name email role createdAt")
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
    ]);
    const aggregates = await getOrderAggregates(users.map((user) => user._id));

    return res.status(200).json({
      success: true,
      customers: users.map((user) => serializeCustomer(user, aggregates.get(String(user._id)))),
      pagination: { page: pagination.page, limit: pagination.limit, total, totalPages: Math.ceil(total / pagination.limit) },
    });
  } catch (error) {
    console.error("[Admin Customer List Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to load customers." });
  }
};

export const getAdminCustomerDetails = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.customerId)) {
    return res.status(404).json({ success: false, message: "Customer not found." });
  }
  const pagination = getPagination(req.query);
  if (!pagination) {
    return res.status(400).json({ success: false, message: "Invalid order pagination parameters." });
  }

  try {
    const user = await User.findOne({ _id: req.params.customerId, role: "customer" })
      .select("name email role createdAt")
      .lean();
    if (!user) return res.status(404).json({ success: false, message: "Customer not found." });

    const [aggregateMap, total, orders] = await Promise.all([
      getOrderAggregates([user._id]),
      Order.countDocuments({ customerId: user._id }),
      Order.find({ customerId: user._id })
        .sort({ orderDate: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
    ]);
    const aggregate = aggregateMap.get(String(user._id));

    return res.status(200).json({
      success: true,
      customer: serializeCustomer(user, aggregate),
      orders: orders.map(serializeOrder),
      pagination: { page: pagination.page, limit: pagination.limit, total, totalPages: Math.ceil(total / pagination.limit) },
    });
  } catch (error) {
    console.error("[Admin Customer Details Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to load customer details." });
  }
};

export const getAdminProducts = async (req, res) => {
  const pagination = getPagination(req.query);
  const search = getSearch(req.query.search);
  if (!pagination || search === null) {
    return res.status(400).json({ success: false, message: "Invalid product search or pagination parameters." });
  }

  const query = {
    isActive: { $ne: false },
    category: { $in: CATEGORY_NAMES },
  };
  if (search) {
    const expression = new RegExp(escapeRegex(search), "i");
    query.$or = [{ name: expression }, { category: expression }];
  }
  if (req.query.category !== undefined) {
    if (typeof req.query.category !== "string" || req.query.category.length > 80) {
      return res.status(400).json({ success: false, message: "Invalid product category." });
    }
    if (req.query.category.trim()) {
      const selectedCategory = CATEGORIES.find(
        (category) => category.name.toLowerCase() === req.query.category.trim().toLowerCase(),
      );
      query.category = selectedCategory ? selectedCategory.name : { $in: [] };
    }
  }

  try {
    const [total, products, categories] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .sort({ createdAt: -1, id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean({ flattenMaps: true }),
      getCategoriesWithCounts(),
    ]);
    return res.status(200).json({
      success: true,
      products,
      categories,
      pagination: { page: pagination.page, limit: pagination.limit, total, totalPages: Math.ceil(total / pagination.limit) },
    });
  } catch (error) {
    console.error("[Admin Product List Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to load products." });
  }
};

const normalizeProductInput = (body, existing = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Provide valid product details." };
  }

  const name = body.name === undefined ? existing.name : body.name;
  const category = body.category === undefined ? existing.category : body.category;
  const description = body.description === undefined ? existing.description : body.description;
  const image = body.image === undefined ? existing.image : body.image;
  const priceValue = body.price === undefined ? existing.price : body.price;
  const stockValue = body.stockCount === undefined ? existing.stockCount : body.stockCount;
  const originalPriceValue = body.originalPrice === undefined ? existing.originalPrice : body.originalPrice;

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 200) {
    return { error: "Product name must be between 2 and 200 characters." };
  }
  if (typeof category !== "string" || category.trim().length < 1 || category.trim().length > 80) {
    return { error: "Select a valid product category." };
  }
  const selectedCategory = CATEGORIES.find(
    (item) => item.name.toLowerCase() === category.trim().toLowerCase(),
  );
  if (!selectedCategory) return { error: "Select a valid product category." };
  if (typeof description !== "string" || description.trim().length < 1 || description.trim().length > 10000) {
    return { error: "Product description is required and must be at most 10,000 characters." };
  }
  if (typeof image !== "string" || image.trim().length === 0 || image.length > 2048) {
    return { error: "Provide a valid product image URL." };
  }
  try {
    const imageUrl = new URL(image.trim());
    if (!["http:", "https:"].includes(imageUrl.protocol)) return { error: "Product image must use HTTP or HTTPS." };
  } catch {
    return { error: "Provide a valid product image URL." };
  }

  const price = Number(priceValue);
  if (priceValue === "" || !Number.isFinite(price) || price < 0) {
    return { error: "Product price must be a non-negative number." };
  }
  const stockCount = Number(stockValue);
  if (stockValue === "" || !Number.isSafeInteger(stockCount) || stockCount < 0) {
    return { error: "Stock quantity must be a non-negative whole number." };
  }

  let originalPrice;
  if (originalPriceValue !== undefined && originalPriceValue !== null && originalPriceValue !== "") {
    originalPrice = Number(originalPriceValue);
    if (!Number.isFinite(originalPrice) || originalPrice < 0) {
      return { error: "Original price must be a non-negative number." };
    }
  }

  let features = body.features === undefined ? (existing.features || []) : body.features;
  if (typeof features === "string") features = features.split(/\r?\n/);
  if (!Array.isArray(features) || features.length > 100 || features.some((feature) => typeof feature !== "string" || feature.length > 500)) {
    return { error: "Product features must be a list of text values." };
  }

  const specifications = body.specifications === undefined ? (existing.specifications || {}) : body.specifications;
  if (!specifications || typeof specifications !== "object" || Array.isArray(specifications)) {
    return { error: "Product specifications must be an object." };
  }
  const normalizedSpecifications = {};
  for (const [key, value] of Object.entries(specifications)) {
    if (
      key.trim().length < 1
      || key.length > 80
      || ["__proto__", "constructor", "prototype"].includes(key.trim())
      || typeof value !== "string"
      || value.length > 500
      || Object.keys(normalizedSpecifications).length >= 100
    ) {
      return { error: "Product specification keys and values have invalid lengths or types." };
    }
    normalizedSpecifications[key.trim()] = value.trim();
  }

  return {
    value: {
      name: name.trim(),
      category: selectedCategory.name,
      description: description.trim(),
      image: image.trim(),
      images: [image],
      price,
      originalPrice,
      discount: originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0,
      stockCount,
      inStock: stockCount > 0,
      features: features.map((feature) => feature.trim()).filter(Boolean),
      specifications: normalizedSpecifications,
    },
  };
};

export const createAdminProduct = async (req, res) => {
  const parsed = normalizeProductInput(req.body);
  if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });

  try {
    const highestId = await Product.findOne().sort({ id: -1 }).select("id").lean();
    const id = (highestId?.id || 0) + 1;
    const product = await Product.create({ ...parsed.value, id });
    return res.status(201).json({ success: true, product: product.toJSON() });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "A product ID conflict occurred. Refresh the catalog and retry." });
    }
    console.error("[Admin Product Create Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to create product." });
  }
};

export const updateAdminProduct = async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId < 1) {
    return res.status(404).json({ success: false, message: "Product not found." });
  }

  try {
    const existingDocument = await Product.findOne({
      id: productId,
      isActive: { $ne: false },
      category: { $in: CATEGORY_NAMES },
    });
    if (!existingDocument) return res.status(404).json({ success: false, message: "Product not found." });
    const existing = existingDocument.toObject({ flattenMaps: true });
    const parsed = normalizeProductInput(req.body, existing);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });

    const product = await Product.findOneAndUpdate(
      { id: productId },
      { $set: parsed.value },
      { returnDocument: "after", runValidators: true },
    ).lean({ flattenMaps: true });
    return res.status(200).json({ success: true, product });
  } catch (error) {
    console.error("[Admin Product Update Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to update product." });
  }
};

export const deleteAdminProduct = async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId < 1) {
    return res.status(404).json({ success: false, message: "Product not found." });
  }
  try {
    const result = await Product.deleteOne({ id: productId });
    if (result.deletedCount === 0) return res.status(404).json({ success: false, message: "Product not found." });
    return res.status(200).json({ success: true, productId });
  } catch (error) {
    console.error("[Admin Product Delete Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to delete product." });
  }
};

const getAdminOrdersQuery = (req) => {
  const pagination = getPagination(req.query);
  const search = getSearch(req.query.search);
  if (!pagination || search === null) return { error: "Invalid order search or pagination parameters." };

  const query = {};
  if (req.query.status !== undefined) {
    if (!ORDER_STATUSES.includes(req.query.status)) return { error: "Invalid order status filter." };
    query.orderStatus = req.query.status;
  }
  if (search) {
    const expression = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { orderNumber: expression },
      { customerName: expression },
      { customerEmail: expression },
    ];
  }
  return { pagination, query };
};

export const getAdminOrders = async (req, res) => {
  const parsed = getAdminOrdersQuery(req);
  if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
  const { pagination, query } = parsed;
  try {
    const [total, orders] = await Promise.all([
      Order.countDocuments(query),
      Order.find(query)
        .sort({ orderDate: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
    ]);
    return res.status(200).json({
      success: true,
      orders: orders.map(serializeOrder),
      pagination: { page: pagination.page, limit: pagination.limit, total, totalPages: Math.ceil(total / pagination.limit) },
      statuses: ORDER_STATUSES,
    });
  } catch (error) {
    console.error("[Admin Order List Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to load orders." });
  }
};

export const getAdminOrderDetails = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(404).json({ success: false, message: "Order not found." });
  }
  try {
    const order = await Order.findById(req.params.orderId).lean();
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.status(200).json({ success: true, order: serializeOrder(order) });
  } catch (error) {
    console.error("[Admin Order Details Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to load order details." });
  }
};

export const updateAdminOrderStatus = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(404).json({ success: false, message: "Order not found." });
  }
  const orderStatus = req.body?.orderStatus;
  if (!ORDER_STATUSES.includes(orderStatus)) {
    return res.status(400).json({ success: false, message: "Select a valid order status." });
  }
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { $set: { orderStatus } },
      { returnDocument: "after", runValidators: true },
    ).lean();
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.status(200).json({ success: true, order: serializeOrder(order) });
  } catch (error) {
    console.error("[Admin Order Status Update Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to update order status." });
  }
};
