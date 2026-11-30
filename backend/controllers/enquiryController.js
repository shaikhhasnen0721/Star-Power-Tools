import mongoose from "mongoose";
import Enquiry from "../models/enquiry.js";

// POST /api/enquiries — public contact form & "Request Price" submission
export const createEnquiry = async (req, res, next) => {
  try {
    const { name, phone, email = "", message, product = null, source = "contact-form" } = req.body;

    if (!name?.trim() || !phone?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, phone number, and message are required.",
      });
    }

    const validSource = ["contact-form", "request-price"].includes(source)
      ? source
      : "contact-form";

    const productId =
      product && mongoose.Types.ObjectId.isValid(product) ? product : null;

    const enquiry = await Enquiry.create({
      name: name.trim(),
      phone: phone.trim(),
      email: String(email).trim().toLowerCase(),
      message: message.trim(),
      product: productId,
      source: validSource,
      status: "new",
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully! Our team will contact you soon.",
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};
