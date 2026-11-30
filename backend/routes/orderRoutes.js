import express from "express";
import { getMyOrders, trackOrder, getOrderById } from "../controllers/orderController.js";
import { protect, optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyOrders);
router.post("/track", trackOrder);
router.get("/:id", optionalAuth, getOrderById);

export default router;
