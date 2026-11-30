import Settings from "../models/settings.js";

const getOrCreateSettings = async () => {
  let settings = await Settings.findOne({ singletonKey: "main" });
  if (!settings) {
    settings = await Settings.create({ singletonKey: "main" });
  }
  return settings;
};

// GET /api/settings/public
export const getPublicSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();

    return res.status(200).json({
      success: true,
      settings: {
        shopName: settings.shopName,
        phone: settings.phone,
        whatsappNumber: settings.whatsappNumber,
        email: settings.email,
        address: settings.address,
        mapLink: settings.mapLink,
        razorpayMeLink: settings.razorpayMeLink || "https://razorpay.me/@mohammedhasnen",
        openingHours: settings.openingHours,
        announcementText: settings.announcementText,
        heroTitle: settings.heroTitle,
        heroSubtitle: settings.heroSubtitle,
        socialLinks: settings.socialLinks || {},
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/settings
export const getAdminSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/settings
export const updateAdminSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    const allowedFields = [
      "shopName",
      "phone",
      "whatsappNumber",
      "email",
      "address",
      "mapLink",
      "razorpayMeLink",
      "openingHours",
      "announcementText",
      "heroTitle",
      "heroSubtitle",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        settings[field] = String(req.body[field]).trim();
      }
    }

    if (req.body.socialLinks && typeof req.body.socialLinks === "object") {
      settings.socialLinks = {
        instagram: String(req.body.socialLinks.instagram || "").trim(),
        facebook: String(req.body.socialLinks.facebook || "").trim(),
        youtube: String(req.body.socialLinks.youtube || "").trim(),
      };
    }

    await settings.save();

    return res.status(200).json({
      success: true,
      message: "Shop settings updated successfully.",
      settings,
    });
  } catch (error) {
    next(error);
  }
};
