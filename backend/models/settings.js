import mongoose from "mongoose";

/**
 * Settings schema stores a single shop-configuration document
 * editable by the shop owner from the Admin Settings page.
 */
const settingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "main",
      unique: true,
    },
    shopName: {
      type: String,
      default: "Star Power Tools",
      trim: true,
    },
    phone: {
      type: String,
      default: "+91 70162 25403",
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: "917016225403",
      trim: true,
    },
    email: {
      type: String,
      default: "sales@starpowertools.in",
      trim: true,
    },
    address: {
      type: String,
      default: "Industrial Tools Market, Main Road, Gujarat, India",
      trim: true,
    },
    mapLink: {
      type: String,
      default: "https://www.google.com/maps",
      trim: true,
    },
    razorpayMeLink: {
      type: String,
      default: "https://razorpay.me/@mohammedhasnen",
      trim: true,
    },
    openingHours: {
      type: String,
      default: "Mon – Sat: 9:30 AM – 8:00 PM",
      trim: true,
    },
    announcementText: {
      type: String,
      default: "Welcome to Star Power Tools | Industrial Machines, Power Tools & Cutting Blades",
      trim: true,
    },
    heroTitle: {
      type: String,
      default: "POWER YOUR WORK. BUILD YOUR FUTURE.",
      trim: true,
    },
    heroSubtitle: {
      type: String,
      default:
        "Discover heavy-duty power tools, industrial machines, cutting equipment and genuine accessories engineered for every job site.",
      trim: true,
    },
    socialLinks: {
      instagram: { type: String, default: "", trim: true },
      facebook: { type: String, default: "", trim: true },
      youtube: { type: String, default: "", trim: true },
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
