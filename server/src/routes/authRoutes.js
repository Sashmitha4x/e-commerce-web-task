import express from "express";
import {
  registerCustomer,
  loginUser,
  getCurrentSessionUser,
  updateProfile,
  updatePassword,
  getAllUsersAdmin,
  adminUpdateUser,
  adminDeleteUser,
} from "../controllers/authController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerCustomer);
router.post("/login", loginUser);
router.get("/me", requireAuth, getCurrentSessionUser);
router.put("/profile", requireAuth, updateProfile);
router.put("/password", requireAuth, updatePassword);

// Admin User Account Management Routes (Customers Only)
router.get("/users", requireAuth, requireAdmin, getAllUsersAdmin);
router.put("/users/:id", requireAuth, requireAdmin, adminUpdateUser);
router.delete("/users/:id", requireAuth, requireAdmin, adminDeleteUser);

export default router;