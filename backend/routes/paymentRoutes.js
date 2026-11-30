import express from "express";
import {
  createPaymentOrder,
  createRazorpayLinkOrder,
  verifyPayment,
} from "../controllers/paymentController.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create Razorpay payment order (attaches user if logged in)
router.post("/create-order", optionalAuth, createPaymentOrder);

// Create order for direct Razorpay.me payment link
router.post("/create-link-order", optionalAuth, createRazorpayLinkOrder);

// Verify Razorpay payment
router.post("/verify", verifyPayment);

export default router;
