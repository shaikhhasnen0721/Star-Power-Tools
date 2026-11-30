import mongoose from "mongoose";
import Order from "../models/order.js";

/**
 * Normalizes Indian / international phone numbers to digits (last 10 digits if >=10)
 * so "+91 70162 25403" and "7016225403" match reliably.
 */
const normalizePhone = (phone = "") => {
  const digits = String(phone).replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
};

const formatPublicOrder = (order) => ({
  _id: order._id,
  items: order.items,
  totalAmount: order.totalAmount,
  currency: order.currency,
  paymentMethod: order.paymentMethod || "razorpay",
  paymentStatus: order.paymentStatus,
  orderStatus: order.orderStatus,
  statusHistory:
    order.statusHistory?.length > 0
      ? order.statusHistory
      : [{ status: order.orderStatus, note: "Order recorded", at: order.createdAt }],
  customer: {
    name: order.customer?.name || "",
    city: order.customer?.city || "",
    pincode: order.customer?.pincode || "",
  },
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

// GET /api/orders/my — logged-in customer's own orders
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/orders/track — public tracking requiring BOTH Order ID and Phone Number
export const trackOrder = async (req, res, next) => {
  try {
    const { orderId, phone } = req.body;

    if (!orderId?.trim() || !phone?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Both Order ID and Phone Number are required to track an order.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(orderId.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid Order ID format.",
      });
    }

    const order = await Order.findById(orderId.trim());
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "No matching order found. Please check your Order ID and phone number.",
      });
    }

    const storedPhone = normalizePhone(order.customer?.phone);
    const inputPhone = normalizePhone(phone);

    if (!inputPhone || storedPhone !== inputPhone) {
      return res.status(404).json({
        success: false,
        message: "No matching order found. Please check your Order ID and phone number.",
      });
    }

    return res.status(200).json({
      success: true,
      order: formatPublicOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id — protected by owner/admin auth OR matching ?phone= query param
export const getOrderById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const isAdmin = req.user?.role === "admin";
    const isOwner = req.user && order.user && order.user.toString() === req.user._id.toString();
    const phoneParam = req.query.phone ? normalizePhone(req.query.phone) : "";
    const phoneMatches = phoneParam && phoneParam === normalizePhone(order.customer?.phone);

    if (!isAdmin && !isOwner && !phoneMatches) {
      return res.status(403).json({
        success: false,
        message: "Phone verification or account login is required to view this order.",
      });
    }

    return res.status(200).json({
      success: true,
      order: isAdmin || isOwner ? order : formatPublicOrder(order),
    });
  } catch (error) {
    next(error);
  }
};
