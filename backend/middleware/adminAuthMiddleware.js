// backend/middleware/adminAuthMiddleware.js
import jwt from "jsonwebtoken";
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

  try {
    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Verify token claims
    if (!decoded || !decoded.id || decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Token is not authorized for administrative access.",
      });
    }

    // Verify admin still exists in MongoDB Atlas
    const admin = await Admin.findById(decoded.id).select("-password -adminSlot");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "The admin account associated with this session no longer exists.",
      });
    }

    // Attach admin to request object
    req.admin = admin;
    next();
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
};
