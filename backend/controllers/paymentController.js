import mongoose from "mongoose";
import Razorpay from "razorpay";
import crypto from "crypto";
import Product from "../models/product.js";
import Order from "../models/order.js";
import Settings from "../models/settings.js";

// Initialize Razorpay client lazily so missing keys don't crash unrelated imports
const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials are not configured in .env.");
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

/**
 * Shared validation & server-side pricing helper used by both
 * Razorpay Checkout API orders and Razorpay.me payment-link orders.
 */
const validateAndPriceOrder = async (customer, items) => {
  const requiredFields = ["name", "phone", "address", "city", "pincode"];

  for (const field of requiredFields) {
    if (!customer?.[field]?.toString().trim()) {
      const err = new Error(`Customer ${field} is required.`);
      err.statusCode = 400;
      throw err;
    }
  }

  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error("Your cart is empty.");
    err.statusCode = 400;
    throw err;
  }

  const verifiedItems = [];
  let totalAmount = 0;

  for (const item of items) {
    const quantity = Number(item.quantity);

    if (!item.productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      const err = new Error("Invalid product or quantity.");
      err.statusCode = 400;
      throw err;
    }

    if (!/^[a-fA-F0-9]{24}$/.test(item.productId)) {
      const err = new Error("Invalid product ID.");
      err.statusCode = 400;
      throw err;
    }

    const product = await Product.findById(item.productId);

    if (!product || product.isActive === false) {
      const err = new Error("A product in your cart is unavailable.");
      err.statusCode = 404;
      throw err;
    }

    if (typeof product.price !== "number" || !Number.isFinite(product.price) || product.price <= 0) {
      const err = new Error(`${product.name} does not have a valid online purchase price.`);
      err.statusCode = 400;
      throw err;
    }

    if (product.stock < quantity) {
      const err = new Error(`Insufficient stock for ${product.name}.`);
      err.statusCode = 400;
      throw err;
    }

    totalAmount += product.price * quantity;
    verifiedItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity,
    });
  }

  return {
    verifiedItems,
    totalAmount,
    sanitizedCustomer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email || "",
      address: customer.address.trim(),
      city: customer.city.trim(),
      pincode: customer.pincode.trim(),
    },
  };
};

/**
 * Atomically decrements product stock for every line item in a paid order.
 * Rolls back already-decremented items if any product lacks sufficient stock.
 */
export const decrementOrderStock = async (items) => {
  const decremented = [];

  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { returnDocument: "after" }
    );

    if (!updated) {
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.product, { $inc: { stock: prev.quantity } });
      }
      const err = new Error(`Insufficient stock remaining for ${item.name}.`);
      err.statusCode = 409;
      throw err;
    }

    decremented.push(item);
  }
};

/**
 * Restores product stock when a paid order is cancelled.
 */
export const restoreOrderStock = async (items) => {
  for (const item of items) {
    if (mongoose.Types.ObjectId.isValid(item.product)) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }
};

// CREATE RAZORPAY ORDER (Standard Checkout Modal)
export const createPaymentOrder = async (req, res) => {
  try {
    const { customer, items } = req.body;
    const { verifiedItems, totalAmount, sanitizedCustomer } = await validateAndPriceOrder(
      customer,
      items
    );

    const amountInPaise = Math.round(totalAmount * 100);
    if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount.",
      });
    }

    const razorpay = getRazorpayClient();

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `SPT_${Date.now()}`,
    });

    const newOrder = await Order.create({
      user: req.user ? req.user._id : null,
      customer: sanitizedCustomer,
      items: verifiedItems,
      totalAmount,
      currency: "INR",
      paymentMethod: "razorpay",
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending",
      orderStatus: "pending",
      statusHistory: [
        {
          status: "pending",
          note: "Order created, awaiting Razorpay payment confirmation.",
          at: new Date(),
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully.",
      orderId: newOrder._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    console.error("Create Payment Order Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create payment order.",
    });
  }
};

// CREATE DIRECT RAZORPAY.ME LINK ORDER
export const createRazorpayLinkOrder = async (req, res) => {
  try {
    const { customer, items } = req.body;
    const { verifiedItems, totalAmount, sanitizedCustomer } = await validateAndPriceOrder(
      customer,
      items
    );

    const settings = await Settings.findOne({ singletonKey: "main" });
    const baseLink = (
      settings?.razorpayMeLink || "https://razorpay.me/@mohammedhasnen"
    ).replace(/\/+$/, "");

    const linkRef = `RZPL_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

    const newOrder = await Order.create({
      user: req.user ? req.user._id : null,
      customer: sanitizedCustomer,
      items: verifiedItems,
      totalAmount,
      currency: "INR",
      paymentMethod: "razorpay_link",
      razorpayOrderId: linkRef,
      paymentStatus: "pending",
      orderStatus: "pending",
      statusHistory: [
        {
          status: "pending",
          note: "Order placed via Razorpay.me payment link. Awaiting payment verification.",
          at: new Date(),
        },
      ],
    });

    const amountRounded = Math.round(totalAmount);

    return res.status(201).json({
      success: true,
      message: "Order recorded. Complete payment via Razorpay.me link.",
      orderId: newOrder._id,
      totalAmount,
      basePaymentUrl: baseLink,
      paymentUrl: `${baseLink}/${amountRounded}`,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    console.error("Create Razorpay Link Order Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create order.",
    });
  }
};

// VERIFY RAZORPAY PAYMENT
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are incomplete.",
      });
    }

    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        orderId: order._id,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
      });
    }

    const body = `${order.razorpayOrderId}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    const signatureIsValid =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!signatureIsValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    const razorpay = getRazorpayClient();
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match the order.",
      });
    }

    if (payment.status !== "captured") {
      return res.status(409).json({
        success: false,
        message: "Payment is not captured yet. Please contact support if money was deducted.",
        paymentStatus: payment.status,
      });
    }

    await decrementOrderStock(order.items);

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    order.statusHistory.push({
      status: "confirmed",
      note: "Payment verified via Razorpay.",
      at: new Date(),
    });

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully!",
      orderId: order._id,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
    });
  } catch (error) {
    console.error("Payment Verification Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Payment verification failed. Please contact support.",
    });
  }
};
