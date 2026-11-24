import express from "express";
import {
  addWishlistItem,
  getCustomerWishlist,
  removeWishlistItem,
} from "../controllers/wishlistController.js";
import { protectCustomer } from "../middleware/userAuthMiddleware.js";

const router = express.Router();

router.use(protectCustomer);
router.get("/", getCustomerWishlist);
router.post("/items", addWishlistItem);
router.delete("/items/:productId", removeWishlistItem);

export default router;
