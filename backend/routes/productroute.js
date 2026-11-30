import express from "express";
import {
  getProducts,
  getFeaturedProducts,
  getProductById,
  addProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
} from "../controllers/productcontroller.js";
import { protect, optionalAuth, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public product routes (optionalAuth allows admin to request inactive products)
router.get("/", optionalAuth, getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/:id", optionalAuth, getProductById);

// Protected owner/admin product management routes
router.post("/", protect, adminOnly, addProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.patch("/:id/stock", protect, adminOnly, updateProductStock);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
