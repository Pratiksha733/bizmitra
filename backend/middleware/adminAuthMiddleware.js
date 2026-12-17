// backend/middleware/adminAuthMiddleware.js
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";

/**
 * Middleware to verify that incoming requests have a valid, active Admin JWT token.
 * Rejects unauthenticated requests and customer accounts.
 */
export const protectAdmin = async (req, res, next) => {
  // Allow preflight OPTIONS requests to proceed to CORS handler
  if (req.method === "OPTIONS") {
    return next();
  }

  let token = null;

  // 1. Check Authorization Bearer header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  // 2. Or check secure HttpOnly cookie
  else if (req.cookies && req.cookies.bizmitra_admin_token) {
    token = req.cookies.bizmitra_admin_token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No admin authorization token provided.",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Admin session expired. Please log in again.",
      });
    }
    return res.status(401).json({
      success: false,
      message: "Invalid authorization token.",
    });
  }

  if (
    !decoded
    || typeof decoded.id !== "string"
    || !mongoose.isObjectIdOrHexString(decoded.id)
    || !Number.isFinite(decoded.exp)
    || (decoded.tokenVersion !== undefined
      && (!Number.isSafeInteger(decoded.tokenVersion) || decoded.tokenVersion < 0))
    || decoded.role !== "admin"
  ) {
    return res.status(decoded?.role && decoded.role !== "admin" ? 403 : 401).json({
      success: false,
      message: decoded?.role && decoded.role !== "admin"
        ? "Forbidden. Token is not authorized for administrative access."
        : "Invalid authorization token.",
    });
  }

  try {
    const admin = await Admin.findById(decoded.id)
      .select("-password -adminSlot +tokenVersion");
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "The admin account associated with this session no longer exists.",
      });
    }
    if ((decoded.tokenVersion ?? 0) !== (admin.tokenVersion ?? 0)) {
      return res.status(401).json({
        success: false,
        message: "Admin session is no longer valid. Please log in again.",
      });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    console.error("[Admin Authentication Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify your admin session right now.",
    });
  }
};
