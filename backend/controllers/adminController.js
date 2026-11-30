import mongoose from "mongoose";
import Order from "../models/order.js";
import Product from "../models/product.js";
import Enquiry from "../models/enquiry.js";
import User from "../models/user.js";
import { restoreOrderStock, decrementOrderStock } from "./paymentController.js";

// GET /api/admin/stats — comprehensive dashboard KPIs, charts & alerts
export const getAdminStats = async (_req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      revenueAgg,
      ordersToday,
      ordersThisMonth,
      pendingOrders,
      newEnquiries,
      totalProducts,
      lowStockList,
      outOfStockList,
      monthlySalesRaw,
      topProducts,
      categoryCounts,
      recentOrders,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.countDocuments({
        orderStatus: { $in: ["pending", "confirmed", "processing"] },
      }),
      Enquiry.countDocuments({ status: "new" }),
      Product.countDocuments(),
      Product.find({
        $expr: {
          $and: [
            { $gt: ["$stock", 0] },
            { $lte: ["$stock", { $ifNull: ["$lowStockThreshold", 5] }] },
          ],
        },
      })
        .select("name category brand stock lowStockThreshold image price")
        .sort({ stock: 1 })
        .limit(20),
      Product.find({ stock: 0 })
        .select("name category brand stock image price")
        .sort({ updatedAt: -1 })
        .limit(20),
      Order.aggregate([
        {
          $match: {
            paymentStatus: "paid",
            orderStatus: { $ne: "cancelled" },
            createdAt: { $gte: sixMonthsAgo },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Order.aggregate([
        { $match: { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.name" },
            unitsSold: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 5 },
      ]),
      Product.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5),
    ]);

    // Build contiguous 6-month series so months with 0 sales still show on the chart
    const salesMap = new Map(
      monthlySalesRaw.map((m) => [`${m._id.year}-${m._id.month}`, m])
    );
    const monthlySales = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const match = salesMap.get(key);
      monthlySales.push({
        month: key,
        label: d.toLocaleString("en-IN", { month: "short", year: "2-digit" }),
        revenue: match ? match.revenue : 0,
        orders: match ? match.orders : 0,
      });
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalRevenue: revenueAgg[0]?.total || 0,
        ordersToday,
        ordersThisMonth,
        pendingOrders,
        newEnquiries,
        totalProducts,
        lowStockCount: lowStockList.length,
        outOfStockCount: outOfStockList.length,
        lowStockProducts: lowStockList,
        outOfStockProducts: outOfStockList,
        monthlySales,
        topProducts,
        categoryCounts: categoryCounts.map((c) => ({
          category: c._id || "Uncategorized",
          count: c.count,
        })),
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/orders
export const getAdminOrders = async (req, res, next) => {
  try {
    const {
      orderStatus,
      paymentStatus,
      search,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};
    if (orderStatus && orderStatus !== "all") {
      filter.orderStatus = orderStatus;
    }
    if (paymentStatus && paymentStatus !== "all") {
      filter.paymentStatus = paymentStatus;
    }
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }
    if (search && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const orClauses = [
        { "customer.name": regex },
        { "customer.phone": regex },
        { "customer.email": regex },
        { razorpayOrderId: regex },
      ];
      if (mongoose.Types.ObjectId.isValid(term)) {
        orClauses.push({ _id: new mongoose.Types.ObjectId(term) });
      }
      filter.$or = orClauses;
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [total, orders] = await Promise.all([
      Order.countDocuments(filter),
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: parsedPage,
      pages: Math.max(1, Math.ceil(total / parsedLimit)),
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/orders/:id
export const getAdminOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("items.product", "name image brand category sku");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/orders/:id/status
export const updateAdminOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, note = "", adminNote } = req.body;
    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (orderStatus && !validStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status value.",
      });
    }

    if (paymentStatus && !["pending", "paid", "failed"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status value.",
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const previousOrderStatus = order.orderStatus;
    const previousPaymentStatus = order.paymentStatus;
    const nextOrderStatus = orderStatus || previousOrderStatus;
    const nextPaymentStatus = paymentStatus || previousPaymentStatus;

    // Handle inventory cleanly across paid/unpaid and cancelled/active transitions
    const wasStockDeducted =
      previousPaymentStatus === "paid" && previousOrderStatus !== "cancelled";
    const shouldStockBeDeducted =
      nextPaymentStatus === "paid" && nextOrderStatus !== "cancelled";

    if (!wasStockDeducted && shouldStockBeDeducted) {
      await decrementOrderStock(order.items);
    } else if (wasStockDeducted && !shouldStockBeDeducted) {
      await restoreOrderStock(order.items);
    }

    order.orderStatus = nextOrderStatus;
    order.paymentStatus = nextPaymentStatus;
    if (adminNote !== undefined) {
      order.adminNote = String(adminNote).trim();
    }

    order.statusHistory.push({
      status: nextOrderStatus,
      note:
        String(note).trim() ||
        `Order status: ${nextOrderStatus}, Payment: ${nextPaymentStatus} (updated by owner).`,
      at: new Date(),
    });

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order updated (${nextOrderStatus} / ${nextPaymentStatus}).`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/enquiries
export const getAdminEnquiries = async (req, res, next) => {
  try {
    const { status, source, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status && status !== "all") filter.status = status;
    if (source && source !== "all") filter.source = source;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { phone: regex }, { email: regex }, { message: regex }];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [total, enquiries] = await Promise.all([
      Enquiry.countDocuments(filter),
      Enquiry.find(filter)
        .populate("product", "name image brand category price")
        .sort({ createdAt: -1 })
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: parsedPage,
      pages: Math.max(1, Math.ceil(total / parsedLimit)),
      enquiries,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/enquiries/:id
export const updateAdminEnquiry = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const updates = {};

    if (status !== undefined) {
      if (!["new", "contacted", "closed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry status.",
        });
      }
      updates.status = status;
    }

    if (adminNote !== undefined) {
      updates.adminNote = String(adminNote).trim();
    }

    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    }).populate("product", "name image brand category");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry updated successfully.",
      enquiry,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/enquiries/:id
export const deleteAdminEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/customers — registered customers with order count & total spent
export const getAdminCustomers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = { role: "customer" };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [total, users, orderStats] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit),
      Order.aggregate([
        { $match: { user: { $ne: null } } },
        {
          $group: {
            _id: "$user",
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$paymentStatus", "paid"] },
                      { $ne: ["$orderStatus", "cancelled"] },
                    ],
                  },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));
    const customers = users.map((u) => {
      const s = statsMap.get(u._id.toString());
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        isActive: u.isActive,
        addressesCount: u.addresses?.length || 0,
        orderCount: s?.orderCount || 0,
        totalSpent: s?.totalSpent || 0,
        createdAt: u.createdAt,
      };
    });

    return res.status(200).json({
      success: true,
      total,
      page: parsedPage,
      pages: Math.max(1, Math.ceil(total / parsedLimit)),
      customers,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/customers/:id — activate/deactivate customer account
export const updateAdminCustomerStatus = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "customer" });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const nextActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : !user.isActive;
    user.isActive = nextActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Customer ${nextActive ? "activated" : "deactivated"} successfully.`,
      customer: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};
