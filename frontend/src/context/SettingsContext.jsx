import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { SettingsContext } from "./contexts";

const DEFAULT_SETTINGS = {
  shopName: "Star Power Tools",
  phone: "+91 70162 25403",
  whatsappNumber: "917016225403",
  email: "sales@starpowertools.in",
  address: "Industrial Tools Market, Main Road, Gujarat, India",
  mapLink: "https://www.google.com/maps",
  razorpayMeLink: "https://razorpay.me/@mohammedhasnen",
  openingHours: "Mon – Sat: 9:30 AM – 8:00 PM",
  announcementText: "Welcome to Star Power Tools | Industrial Machines, Power Tools & Cutting Blades",
  heroTitle: "POWER YOUR WORK. BUILD YOUR FUTURE.",
  heroSubtitle:
    "Discover heavy-duty power tools, industrial machines, cutting equipment and genuine accessories engineered for every job site.",
  socialLinks: { instagram: "", facebook: "", youtube: "" },
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState([]);

  const refreshSettings = useCallback(async () => {
    try {
      const [settingsRes, categoriesRes] = await Promise.all([
        api.get("/api/settings/public"),
        api.get("/api/categories"),
      ]);
      if (settingsRes?.settings) {
        setSettings((prev) => ({ ...prev, ...settingsRes.settings }));
      }
      if (Array.isArray(categoriesRes?.categories)) {
        setCategories(categoriesRes.categories);
      }
    } catch {
      // Fall back to defaults gracefully if backend is offline
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/settings/public").catch(() => null),
      api.get("/api/categories").catch(() => null),
    ]).then(([settingsRes, categoriesRes]) => {
      if (!active) return;
      if (settingsRes?.settings) {
        setSettings((prev) => ({ ...prev, ...settingsRes.settings }));
      }
      if (Array.isArray(categoriesRes?.categories)) {
        setCategories(categoriesRes.categories);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const openWhatsApp = useCallback(
    (productName = "") => {
      const cleanNumber = String(settings.whatsappNumber || "917016225403").replace(/\D/g, "");
      const message = productName
        ? `Hello ${settings.shopName}, I would like to enquire about "${productName}". Please share pricing and availability.`
        : `Hello ${settings.shopName}, I would like to enquire about your power tools and machines.`;
      const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [settings.shopName, settings.whatsappNumber]
  );

  const value = useMemo(
    () => ({
      settings,
      categories,
      refreshSettings,
      openWhatsApp,
    }),
    [settings, categories, refreshSettings, openWhatsApp]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
