// backend/middleware/userAuthMiddleware.js
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User.js";

/**
 * Middleware to verify that a request carries a valid customer JWT.
 * Rejects unauthenticated requests and admin tokens.
 */
export const protectCustomer = async (req, res, next) => {
  // Allow preflight OPTIONS requests to proceed to CORS handler
  if (req.method === "OPTIONS") {
    return next();
  }

  let token = null;
  const authorization = req.headers.authorization;

  if (authorization !== undefined) {
    const bearerMatch = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(authorization);
    if (!bearerMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization header.",
      });
    }
    token = bearerMatch[1];
  } else if (req.cookies && req.cookies.bizmitra_customer_token) {
    token = req.cookies.bizmitra_customer_token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Please sign in to continue.",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please sign in again.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid authorization token.",
    });
  }

  if (!decoded || typeof decoded.id !== "string" || !Number.isFinite(decoded.exp)) {
    return res.status(401).json({
      success: false,
      message: "Invalid authorization token.",
    });
  }

  if (
    decoded.tokenVersion !== undefined
    && (!Number.isSafeInteger(decoded.tokenVersion) || decoded.tokenVersion < 0)
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid authorization token.",
    });
  }

  if (decoded.role !== "customer") {
    return res.status(403).json({
      success: false,
      message: "Forbidden. This token is not authorized for customer access.",
    });
  }

  if (!mongoose.isObjectIdOrHexString(decoded.id)) {
    return res.status(401).json({
      success: false,
      message: "Invalid authorization token.",
    });
  }

  try {
    const user = await User.findById(decoded.id).select("-password +tokenVersion");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "The account associated with this session no longer exists.",
      });
    }

    if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({
        success: false,
        message: "Session is no longer valid. Please sign in again.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("[Customer Authentication Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify your session right now.",
    });
  }
};
