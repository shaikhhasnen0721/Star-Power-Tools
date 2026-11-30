import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// POST /api/upload — Owner uploads product or category image
router.post("/", protect, adminOnly, uploadImage.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please choose an image file to upload.",
    });
  }

  return res.status(201).json({
    success: true,
    message: "Image uploaded successfully.",
    url: `/uploads/${req.file.filename}`,
  });
});

export default router;
