import express from "express";
import {
  getAdminStats,
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  getAdminEnquiries,
  updateAdminEnquiry,
  deleteAdminEnquiry,
  getAdminCustomers,
  updateAdminCustomerStatus,
} from "../controllers/adminController.js";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../controllers/settingsController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every /api/admin/* route requires an authenticated shop owner
router.use(protect, adminOnly);

router.get("/stats", getAdminStats);

router.get("/orders", getAdminOrders);
router.get("/orders/:id", getAdminOrderById);
router.patch("/orders/:id/status", updateAdminOrderStatus);

router.get("/enquiries", getAdminEnquiries);
router.patch("/enquiries/:id", updateAdminEnquiry);
router.delete("/enquiries/:id", deleteAdminEnquiry);

router.get("/customers", getAdminCustomers);
router.patch("/customers/:id", updateAdminCustomerStatus);
router.patch("/customers/:id/status", updateAdminCustomerStatus);

router.get("/settings", getAdminSettings);
router.put("/settings", updateAdminSettings);

export default router;
