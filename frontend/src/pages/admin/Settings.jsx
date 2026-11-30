import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "../../api/client";
import { useSettings, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";

export default function Settings() {
  const { refreshSettings } = useSettings();
  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    shopName: "",
    phone: "",
    whatsappNumber: "",
    email: "",
    address: "",
    mapLink: "",
    razorpayMeLink: "",
    openingHours: "",
    announcementText: "",
    heroTitle: "",
    heroSubtitle: "",
    socialLinks: { instagram: "", facebook: "", youtube: "" },
  });

  useEffect(() => {
    let active = true;
    api
      .get("/api/admin/settings")
      .then((res) => {
        if (!active || !res.settings) return;
        setForm({
          shopName: res.settings.shopName || "",
          phone: res.settings.phone || "",
          whatsappNumber: res.settings.whatsappNumber || "",
          email: res.settings.email || "",
          address: res.settings.address || "",
          mapLink: res.settings.mapLink || "",
          razorpayMeLink: res.settings.razorpayMeLink || "https://razorpay.me/@mohammedhasnen",
          openingHours: res.settings.openingHours || "",
          announcementText: res.settings.announcementText || "",
          heroTitle: res.settings.heroTitle || "",
          heroSubtitle: res.settings.heroSubtitle || "",
          socialLinks: {
            instagram: res.settings.socialLinks?.instagram || "",
            facebook: res.settings.socialLinks?.facebook || "",
            youtube: res.settings.socialLinks?.youtube || "",
          },
        });
      })
      .catch((err) => error(err.message))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [error]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSocial = (e) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [e.target.name]: e.target.value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.put("/api/admin/settings", form);
      await refreshSettings();
      success("Shop settings saved and published to storefront.");
    } catch (err) {
      error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton height={360} />;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Storefront Configuration</span>
          <h1>Shop Settings</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="admin-card" style={{ display: "grid", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
          <Input label="Shop Name" name="shopName" value={form.shopName} onChange={handleChange} />
          <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
          <Input
            label="WhatsApp Number"
            name="whatsappNumber"
            value={form.whatsappNumber}
            onChange={handleChange}
            hint="Digits with country code (e.g. 917016225403)"
          />
          <Input label="Email" name="email" value={form.email} onChange={handleChange} />
          <Input label="Opening Hours" name="openingHours" value={form.openingHours} onChange={handleChange} />
          <Input label="Google Maps URL" name="mapLink" value={form.mapLink} onChange={handleChange} />
        </div>

        <Input
          label="Razorpay.me Payment Link"
          name="razorpayMeLink"
          value={form.razorpayMeLink}
          onChange={handleChange}
          placeholder="https://razorpay.me/@mohammedhasnen"
        />

        <Input label="Shop Address" name="address" as="textarea" rows={2} value={form.address} onChange={handleChange} />
        <Input label="Top Announcement Bar Text" name="announcementText" value={form.announcementText} onChange={handleChange} />
        <Input label="Home Hero Title" name="heroTitle" value={form.heroTitle} onChange={handleChange} />
        <Input label="Home Hero Subtitle" name="heroSubtitle" as="textarea" rows={2} value={form.heroSubtitle} onChange={handleChange} />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
          <Input label="Instagram URL" name="instagram" value={form.socialLinks.instagram} onChange={handleSocial} />
          <Input label="Facebook URL" name="facebook" value={form.socialLinks.facebook} onChange={handleSocial} />
          <Input label="YouTube URL" name="youtube" value={form.socialLinks.youtube} onChange={handleSocial} />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            <Save size={16} /> {saving ? "Saving..." : "Save Shop Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
