import { Link } from "react-router-dom";
import { CheckCircle2, Wrench } from "lucide-react";
import { useSettings } from "../../context/contexts";

export default function About() {
  const { settings } = useSettings();

  return (
    <section className="section-pad">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-frame">
            <img src="/images/cut-off.webp" alt="Industrial cut-off saw and tools" />
          </div>
          <div>
            <span className="eyebrow">About Our Shop</span>
            <h1 style={{ fontSize: "clamp(34px, 4.5vw, 52px)", textTransform: "uppercase", marginBlock: "8px 16px" }}>
              Built For Workshops &amp; Contractors<span>.</span>
            </h1>
            <p style={{ color: "var(--color-steel-700)", marginBottom: 14 }}>
              <strong>{settings.shopName}</strong> supplies industrial-grade power tools, rotary
              hammers, angle grinders, marble cutters, 355mm cut-off machines, demolition breakers,
              and precision cutting discs.
            </p>
            <p style={{ color: "var(--color-steel-700)", marginBottom: 20 }}>
              We partner with leading tool manufacturers including HID, DongCheng, Forever Gold,
              Bosch, and GTECH to make sure both individual technicians and large site contractors
              receive authentic hardware and dependable support.
            </p>
            <div style={{ display: "grid", gap: 10, marginBottom: 24 }}>
              <span style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
                <CheckCircle2 size={17} color="#15803d" /> Genuine machines &amp; spare parts
              </span>
              <span style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
                <Wrench size={17} color="#0d9488" /> Dedicated quote desk for bulk orders
              </span>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/shop" className="btn btn--primary">
                Explore Catalogue
              </Link>
              <Link to="/contact" className="btn btn--outline">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
