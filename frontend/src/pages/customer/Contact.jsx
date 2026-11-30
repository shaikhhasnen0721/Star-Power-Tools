import { useState } from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { api } from "../../api/client";
import { useAuth, useSettings, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function Contact() {
  const { user } = useAuth();
  const { settings, openWhatsApp } = useSettings();
  const { success, error } = useToast();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    message: "",
  });
  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSending(true);
      await api.post("/api/enquiries", { ...form, source: "contact-form" });
      success("Your enquiry has been sent! We will reach out shortly.");
      setForm((prev) => ({ ...prev, message: "" }));
    } catch (err) {
      error(err.message || "Could not send enquiry.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">We Are Here To Help</span>
            <h1>
              Contact {settings.shopName}<span>.</span>
            </h1>
          </div>
        </div>

        <div className="two-col-checkout">
          <form className="surface-card" onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <h2 style={{ fontSize: 24, textTransform: "uppercase" }}>Send An Enquiry</h2>
            <Input
              label="Your Name *"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              <Input
                label="Phone Number *"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <Input
              label="Message / Tool Requirement *"
              name="message"
              as="textarea"
              rows={4}
              value={form.message}
              onChange={handleChange}
              placeholder="Share tool names, quantities, or service questions..."
              required
            />
            <Button type="submit" variant="primary" size="lg" disabled={sending}>
              <Send size={16} /> {sending ? "Sending..." : "Submit Enquiry"}
            </Button>
          </form>

          <div className="surface-card" style={{ display: "grid", gap: 18 }}>
            <h2 style={{ fontSize: 24, textTransform: "uppercase" }}>Shop Details</h2>
            <div style={{ display: "flex", gap: 12 }}>
              <Phone size={20} color="#0d9488" />
              <div>
                <strong style={{ display: "block", fontSize: 13 }}>Phone</strong>
                <a href={`tel:${String(settings.phone || "").replace(/\s+/g, "")}`}>
                  {settings.phone}
                </a>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <Mail size={20} color="#0d9488" />
              <div>
                <strong style={{ display: "block", fontSize: 13 }}>Email</strong>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <MapPin size={20} color="#0d9488" />
              <div>
                <strong style={{ display: "block", fontSize: 13 }}>Address</strong>
                <p style={{ fontSize: 14, color: "var(--color-steel-700)" }}>{settings.address}</p>
                {settings.mapLink && (
                  <a
                    href={settings.mapLink}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 13, fontWeight: 700, color: "var(--color-yellow-ink)" }}
                  >
                    Open in Google Maps →
                  </a>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <Clock size={20} color="#0d9488" />
              <div>
                <strong style={{ display: "block", fontSize: 13 }}>Opening Hours</strong>
                <p style={{ fontSize: 14, color: "var(--color-steel-700)" }}>{settings.openingHours}</p>
              </div>
            </div>

            <Button variant="dark" onClick={() => openWhatsApp()}>
              <MessageCircle size={17} /> Chat on WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
