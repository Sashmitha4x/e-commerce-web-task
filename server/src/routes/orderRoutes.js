import express from "express";
import {
  getMyOrders,
  createOrder,
  updateOrderStatus,
  cancelCustomerOrder,
  clearMyOrders,
} from "../controllers/orderController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireAuth);
router.get("/", getMyOrders);
router.post("/", createOrder);
router.delete("/clear", clearMyOrders);
router.put("/:orderId/cancel", cancelCustomerOrder);
router.put("/:orderId/status", requireAdmin, updateOrderStatus);

export default router;