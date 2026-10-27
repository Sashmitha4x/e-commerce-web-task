import express from "express";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public storefront route: anyone (including Guests) can browse products
router.get("/", getProducts);

// Admin-protected inventory routes
router.post("/", requireAuth, requireAdmin, createProduct);
router.put("/:sku", requireAuth, requireAdmin, updateProduct);
router.delete("/:sku", requireAuth, requireAdmin, deleteProduct);

export default router;