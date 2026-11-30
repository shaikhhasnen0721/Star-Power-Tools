import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Clock, MessageCircle, Star } from "lucide-react";
import { useAuth, useSettings } from "../../context/contexts";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { user } = useAuth();
  const { settings, categories, openWhatsApp } = useSettings();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="brand-logo" style={{ marginBottom: 14 }}>
              <span className="brand-logo__mark">
                <Star size={20} fill="currentColor" />
              </span>
              <span className="brand-logo__text">
                <span className="brand-logo__title">STAR</span>
                <span className="brand-logo__sub">POWER TOOLS</span>
              </span>
            </Link>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: "#a1a1aa", maxWidth: 320 }}>
              Trusted supplier of professional power tools, industrial machinery, cutting discs,
              diamond blades, and genuine workshop spares.
            </p>
          </div>

          <div className="footer-col">
            <h3>Quick Links</h3>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/shop">Shop All Tools</Link>
              <Link to="/track-order">Track Your Order</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact &amp; Enquiry</Link>
              {user ? (
                <Link to="/account">My Account</Link>
              ) : (
                <>
                  <Link to="/login">Customer Login</Link>
                  <Link to="/register">Create Account</Link>
                </>
              )}
              {settings.razorpayMeLink && (
                <a href={settings.razorpayMeLink} target="_blank" rel="noreferrer">
                  Pay via Razorpay
                </a>
              )}
            </div>
          </div>

          <div className="footer-col">
            <h3>Categories</h3>
            <div className="footer-links">
              {categories.slice(0, 8).map((cat) => (
                <Link key={cat._id || cat.name} to={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}>
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h3>Contact Shop</h3>
            <div className="footer-links" style={{ fontSize: 13 }}>
              <span style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <MapPin size={16} style={{ flexShrink: 0, color: "var(--color-yellow)", marginTop: 2 }} />
                <span>{settings.address}</span>
              </span>
              <a
                href={`tel:${String(settings.phone || "").replace(/\s+/g, "")}`}
                style={{ display: "flex", gap: 8, alignItems: "center" }}
              >
                <Phone size={15} style={{ color: "var(--color-yellow)" }} />
                <span>{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                style={{ display: "flex", gap: 8, alignItems: "center" }}
              >
                <Mail size={15} style={{ color: "var(--color-yellow)" }} />
                <span>{settings.email}</span>
              </a>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Clock size={15} style={{ color: "var(--color-yellow)" }} />
                <span>{settings.openingHours}</span>
              </span>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                style={{ width: "fit-content", marginTop: 6 }}
                onClick={() => openWhatsApp()}
              >
                <MessageCircle size={15} /> WhatsApp Enquiry
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} {settings.shopName}. All rights reserved.
          </span>
          <span>Built for contractors, workshops &amp; industrial teams.</span>
        </div>
      </div>
    </footer>
  );
}
