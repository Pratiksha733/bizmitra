import express from "express";
import { getCheckoutSummary } from "../controllers/checkoutController.js";
import {
  getCustomerOrderDetails,
  getCustomerOrders,
  getCustomerOrderConfirmation,
  placeCustomerOrder,
} from "../controllers/orderController.js";
import { protectCustomer } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

router.use(protectCustomer);
router.get("/summary", getCheckoutSummary);
router.post("/place-order", placeCustomerOrder);
router.get("/confirmation/:orderNumber", getCustomerOrderConfirmation);
router.get("/orders", getCustomerOrders);
router.get("/orders/:orderId", getCustomerOrderDetails);

export default router;
