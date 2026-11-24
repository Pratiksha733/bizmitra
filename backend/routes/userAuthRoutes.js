// backend/routes/userAuthRoutes.js
import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getMyProfile,
  updateProfile,
  changePassword,
} from "../controllers/userAuthController.js";
import {
  getCustomerAddresses,
  saveCustomerAddress,
} from "../controllers/addressController.js";
import { protectCustomer } from "../middleware/userAuthMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Rate limiters for customer auth endpoints
const customerLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxAttempts: 15,
  message: "Too many login attempts. Please try again later.",
});

const customerRegisterLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxAttempts: 10,
  message: "Too many registration attempts. Please try again later.",
});

// Public routes
router.post("/register", customerRegisterLimiter, registerUser);
router.post("/login", customerLoginLimiter, loginUser);
router.post("/logout", protectCustomer, logoutUser);

// Protected routes — require valid customer JWT
router.get("/me", protectCustomer, getMyProfile);
router.put("/profile", protectCustomer, updateProfile);
router.put("/change-password", protectCustomer, changePassword);
router.get("/addresses", protectCustomer, getCustomerAddresses);
router.post("/addresses", protectCustomer, saveCustomerAddress);

export default router;
