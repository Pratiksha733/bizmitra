// backend/routes/adminAuthRoutes.js
import express from "express";
import {
  checkSetupStatus,
  setupAdmin,
  loginAdmin,
  recoverAdmin,
  logoutAdmin,
  getAdminProfile,
} from "../controllers/adminAuthController.js";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminCustomerDetails,
  getAdminCustomers,
  getAdminDashboard,
  getAdminOrderDetails,
  getAdminOrders,
  getAdminProducts,
  updateAdminOrderStatus,
  updateAdminProduct,
} from "../controllers/adminManagementController.js";
import { protectAdmin } from "../middleware/adminAuthMiddleware.js";
import {
  adminLoginLimiter,
  adminRecoveryLimiter,
  adminSetupLimiter,
} from "../middleware/rateLimiter.js";

const router = express.Router();

// Query setup status (used by frontend to dynamically direct to setup or login)
router.get("/setup-status", checkSetupStatus);

// One-time Initial Admin Setup (Protected by ADMIN_SETUP_SECRET + Rate Limiter)
router.post("/setup", adminSetupLimiter, setupAdmin);

// Admin Login (Protected by Rate Limiter)
router.post("/login", adminLoginLimiter, loginAdmin);

// Reset credentials for the existing admin (protected by ADMIN_RECOVERY_SECRET)
router.post("/recover", adminRecoveryLimiter, recoverAdmin);

// Admin Logout
router.post("/logout", protectAdmin, logoutAdmin);

// Protected Admin Profile route
router.get("/me", protectAdmin, getAdminProfile);

// Admin-only customer, catalog, and order management
router.get("/dashboard", protectAdmin, getAdminDashboard);
router.get("/customers", protectAdmin, getAdminCustomers);
router.get("/customers/:customerId", protectAdmin, getAdminCustomerDetails);
router.get("/products", protectAdmin, getAdminProducts);
router.post("/products", protectAdmin, createAdminProduct);
router.put("/products/:productId", protectAdmin, updateAdminProduct);
router.delete("/products/:productId", protectAdmin, deleteAdminProduct);
router.get("/orders", protectAdmin, getAdminOrders);
router.get("/orders/:orderId", protectAdmin, getAdminOrderDetails);
router.patch("/orders/:orderId/status", protectAdmin, updateAdminOrderStatus);

export default router;
