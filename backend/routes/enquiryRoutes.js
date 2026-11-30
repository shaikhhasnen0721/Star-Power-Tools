import express from "express";
import rateLimit from "express-rate-limit";
import { createEnquiry } from "../controllers/enquiryController.js";

const router = express.Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many enquiry requests. Please wait a few minutes or call us directly.",
  },
});

router.post("/", enquiryLimiter, createEnquiry);

export default router;
