import express from "express";
import {
  addCartItem,
  clearCustomerCart,
  getCustomerCart,
  mergeGuestCart,
  removeCartItem,
  setCartItemQuantity,
} from "../controllers/cartController.js";
import { protectCustomer } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

router.use(protectCustomer);
router.get("/", getCustomerCart);
router.post("/items", addCartItem);
router.post("/merge", mergeGuestCart);
router.put("/items/:productId", setCartItemQuantity);
router.delete("/items/:productId", removeCartItem);
router.delete("/", clearCustomerCart);

export default router;
