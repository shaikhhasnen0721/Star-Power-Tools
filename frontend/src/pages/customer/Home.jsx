import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileText,
  Headphones,
  Layers,
  MessageCircle,
  PackageSearch,
  Search,
  ShieldCheck,
  Star,
  Truck,
  User,
  Wrench,
} from "lucide-react";
import { api, resolveAssetUrl } from "../../api/client";
import { useAuth, useSettings } from "../../context/contexts";
import CategoryIcon from "../../components/ui/CategoryIcon";
import ProductGrid from "../../components/product/ProductGrid";
import Button from "../../components/ui/Button";

const BRAND_PROFILES = [
  { name: "HID", tagline: "Power In Your Hands" },
  { name: "DongCheng", tagline: "Heavy Industrial Grade" },
  { name: "Forever Gold", tagline: "Built To Last" },
  { name: "Bosch", tagline: "Precision Engineering" },
  { name: "GTECH", tagline: "Smart Pro Hardware" },
];

const TESTIMONIALS = [
  {
    name: "Patel Civil Contractors",
    role: "Verified Bulk Buyer · Surat",
    quote:
      "We buy rotary hammers and marble cutters in bulk from Star Power Tools. Genuine machines, GST invoices, and prompt pricing support.",
  },
  {
    name: "Imran Steel Fabrication",
    role: "Industrial Workshop · Ahmedabad",
    quote:
      "Their 355mm cut-off machines and diamond cutting discs last significantly longer under daily fabrication shifts.",
  },
  {
    name: "Kiran MEP & Electricals",
    role: "Site Engineering Team · Vadodara",
    quote:
      "Fast WhatsApp quotes and reliable spare parts availability keep our site teams running without downtime.",
  },
];

const WORKSHOP_SOLUTIONS = [
  {
    title: "Civil & Construction Sites",
    desc: "SDS-Plus rotary hammers, 5kg–20kg demolition breakers, and concrete vibrators built for continuous shifts.",
  },
  {
    title: "Metal & Steel Fabrication",
    desc: "355mm abrasive & TCT cut-off saws, 4\"–7\" angle grinders, and stainless cutting discs.",
  },
  {
    title: "Marble, Granite & Carpentry",
    desc: "110mm–125mm marble cutters, circular wood saws, and zero-chipping diamond blades.",
  },
  {
    title: "Spares & Workshop Maintenance",
    desc: "Genuine chucks, carbon brushes, chisels, drill bit kits, and protective workshop gear.",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings, categories, openWhatsApp } = useSettings();
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [heroQuery, setHeroQuery] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/api/products/featured?limit=8")
      .then((res) => {
        if (active) setFeatured(res.products || []);
      })
      .catch(() => {
        if (active) setFeatured([]);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  const titleWords = String(settings.heroTitle || "POWER YOUR WORK. BUILD YOUR FUTURE.").split(".");
  const firstLine = titleWords[0] ? `${titleWords[0]}.` : "POWER YOUR WORK.";
  const secondLine = titleWords.slice(1).join(".").trim() || "BUILD YOUR FUTURE.";
  const totalCatalogCount = categories.reduce((sum, c) => sum + Number(c.productCount || 0), 0);

  return (
    <>
      {/* HERO */}
      <section className="hero-band">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow eyebrow--light">
              <Star size={14} fill="currentColor" /> INDUSTRIAL TOOLS &amp; MACHINERY
            </span>
            <h1 className="hero-title">
              {firstLine}
              <br />
              <span>{secondLine}</span>
            </h1>
            <p className="hero-copy">{settings.heroSubtitle}</p>

            {/* Quick Catalogue Search */}
            <form className="hero-search-bar" onSubmit={handleHeroSearch} role="search">
              <Search size={18} className="hero-search-bar__icon" />
              <input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search 98+ tools (e.g. 13mm drill, 355mm cut-off, diamond blade)..."
                aria-label="Search tools and machinery"
              />
              <Button type="submit" variant="primary" size="sm">
                Search
              </Button>
            </form>

            <div className="hero-ctas">
              <Link to="/shop" className="btn btn--primary btn--lg">
                Explore Catalogue <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="btn btn--outline-light btn--lg">
                Request Bulk Quote
              </Link>
            </div>

            <div className="hero-trust">
              <span className="hero-trust__item">
                <CheckCircle2 size={16} color="#2dd4bf" /> Genuine Brand Warranty
              </span>
              <span className="hero-trust__item">
                <ShieldCheck size={16} color="#2dd4bf" /> Verified Razorpay Checkout
              </span>
              <span className="hero-trust__item">
                <Headphones size={16} color="#2dd4bf" /> Workshop Expert Support
              </span>
            </div>
          </div>

          <div className="hero-panel" aria-label="Storefront highlights and quick category navigation">
            <div className="hero-panel__header">
              <div>
                <div style={{ fontSize: 11, color: "#a1a1aa", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Live Inventory Desk
                </div>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: 22, letterSpacing: "0.04em" }}>
                  {settings.shopName?.toUpperCase()}
                </strong>
              </div>
              <span className="hero-panel__badge">
                <Layers size={13} /> Ready Stock
              </span>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric-box">
                <strong>{totalCatalogCount > 0 ? `${totalCatalogCount}+` : "98+"}</strong>
                <span>Tools, Machines &amp; Blades</span>
              </div>
              <div className="hero-metric-box">
                <strong>{categories.length || 8}</strong>
                <span>Industrial Categories</span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, color: "#a1a1aa", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
                Quick Jump To Category
              </div>
              <div className="hero-quick-links">
                {categories.slice(0, 6).map((cat) => (
                  <Link
                    key={cat._id || cat.name}
                    to={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                    className="hero-quick-link"
                  >
                    <span>{cat.name}</span>
                    <ArrowRight size={13} />
                  </Link>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 4 }}>
              <Link to={user ? "/account" : "/login"} className="btn btn--outline-light btn--sm" style={{ flex: 1 }}>
                <User size={15} /> {user ? "My Account" : "User Login"}
              </Link>
              <Link to="/track-order" className="btn btn--outline-light btn--sm" style={{ flex: 1 }}>
                <PackageSearch size={15} /> Track Order
              </Link>
              {settings.razorpayMeLink && (
                <a
                  href={settings.razorpayMeLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary btn--sm"
                  style={{ flex: 1 }}
                >
                  <CreditCard size={15} /> Pay via Razorpay
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="hazard-stripe" aria-hidden="true" />

      {/* SHOP ASSURANCE STRIP */}
      <section className="assurance-strip" aria-label="Store guarantees">
        <div className="container assurance-grid">
          <div className="assurance-item">
            <ShieldCheck size={20} color="#0d9488" />
            <div>
              <strong>100% Genuine Tools</strong>
              <span>Authentic brand-sealed stock</span>
            </div>
          </div>
          <div className="assurance-item">
            <FileText size={20} color="#0d9488" />
            <div>
              <strong>GST Tax Invoice</strong>
              <span>B2B &amp; contractor billing ready</span>
            </div>
          </div>
          <div className="assurance-item">
            <Truck size={20} color="#0d9488" />
            <div>
              <strong>Fast 24–48h Dispatch</strong>
              <span>Tracked shipping across India</span>
            </div>
          </div>
          <div className="assurance-item">
            <CreditCard size={20} color="#0d9488" />
            <div>
              <strong>Secure Razorpay Pay</strong>
              <span>UPI, Cards, NetBanking &amp; Link</span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Explore Our Collection</span>
              <h2>
                Shop By Category<span>.</span>
              </h2>
            </div>
            <Link to="/shop" className="btn btn--outline btn--sm">
              View All Products <ArrowRight size={15} />
            </Link>
          </div>

          <div className="category-grid">
            {categories.map((cat) => (
              <Link
                key={cat._id || cat.name}
                to={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                className="category-tile"
              >
                <div className="category-tile__top">
                  <div className="category-tile__icon">
                    <CategoryIcon name={cat.icon} size={22} />
                  </div>
                  {cat.image && (
                    <img
                      src={resolveAssetUrl(cat.image)}
                      alt={cat.name}
                      className="category-tile__thumb"
                      loading="lazy"
                    />
                  )}
                </div>
                <h3>{cat.name}</h3>
                <p>{cat.description || "Professional grade tools and industrial spares."}</p>
                <span className="category-tile__cta">
                  Explore {cat.productCount ? `(${cat.productCount} items)` : ""} <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="section-pad" style={{ background: "var(--color-surface-muted)" }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Top Workshop Picks</span>
              <h2>
                Featured Tools &amp; Best Sellers<span>.</span>
              </h2>
            </div>
            <Link to="/shop" className="btn btn--dark btn--sm">
              Browse Full Shop <ArrowRight size={15} />
            </Link>
          </div>

          <ProductGrid products={featured} loading={loadingFeatured} columns={4} />
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section-pad dark-band">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow eyebrow--light">The Star Standard</span>
              <h2 style={{ color: "#ffffff" }}>
                Why Contractors Choose Us<span>.</span>
              </h2>
            </div>
          </div>

          <div className="why-grid">
            <div className="why-card">
              <div className="why-card__icon">
                <Wrench size={22} />
              </div>
              <h3>Wide Industrial Range</h3>
              <p>
                From 10mm impact drills to 20kg demolition breakers and 355mm cut-off saws.
              </p>
            </div>
            <div className="why-card">
              <div className="why-card__icon">
                <ShieldCheck size={22} />
              </div>
              <h3>Trusted Brands</h3>
              <p>
                Authorized stock from HID, DongCheng, Forever Gold, Bosch, and GTECH.
              </p>
            </div>
            <div className="why-card">
              <div className="why-card__icon">
                <Truck size={22} />
              </div>
              <h3>Fast Order Dispatch</h3>
              <p>
                Live inventory tracking, secure Razorpay checkout, and transparent order updates.
              </p>
            </div>
            <div className="why-card">
              <div className="why-card__icon">
                <MessageCircle size={22} />
              </div>
              <h3>Direct Quote Desk</h3>
              <p>
                Need bulk pricing or custom blade specs? Request a quote directly or via WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BRANDS */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Authorized Brands We Stock</span>
              <h2>
                Built By Industry Leaders<span>.</span>
              </h2>
            </div>
          </div>
          <div className="brand-strip">
            {BRAND_PROFILES.map((brand) => (
              <Link
                key={brand.name}
                to={`/shop?brand=${encodeURIComponent(brand.name)}`}
                className="brand-pill"
              >
                <span className="brand-pill__name">{brand.name}</span>
                <span className="brand-pill__tag">{brand.tagline}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WORKSHOP SOLUTIONS */}
      <section className="section-pad" style={{ background: "var(--color-surface-muted)" }}>
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">About {settings.shopName}</span>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 44px)", textTransform: "uppercase", marginBlock: "8px 16px" }}>
              Your Work Deserves Reliable Machines.
            </h2>
            <p style={{ color: "var(--color-steel-700)", marginBottom: 14 }}>
              We supply contractors, fabricators, stone workshops, and maintenance teams with
              heavy-duty power tools, cutting machines, abrasive discs, and spare parts.
            </p>
            <p style={{ color: "var(--color-steel-700)", marginBottom: 24 }}>
              Whether you are buying a single angle grinder online or quoting equipment for an
              entire job site, our team helps you pick the right tool for the workload.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/about" className="btn btn--dark">
                Read Our Story
              </Link>
              <Link to="/contact" className="btn btn--outline">
                Contact Shop
              </Link>
            </div>
          </div>

          <div className="solutions-matrix">
            {WORKSHOP_SOLUTIONS.map((sol) => (
              <div key={sol.title} className="solution-card">
                <h3>{sol.title}</h3>
                <p>{sol.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Customer Feedback</span>
              <h2>
                Trusted On Job Sites<span>.</span>
              </h2>
            </div>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((item) => (
              <blockquote key={item.name} className="testimonial-card">
                <div style={{ display: "flex", gap: 3, color: "var(--color-yellow)" }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" />
                  ))}
                </div>
                <p style={{ fontSize: 14, color: "var(--color-steel-700)", flex: 1 }}>
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer>
                  <strong style={{ display: "block", fontSize: 14 }}>{item.name}</strong>
                  <span style={{ fontSize: 12, color: "var(--color-steel-500)" }}>{item.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <span className="eyebrow" style={{ color: "#ccfbf1" }}>
              Need Tool Guidance Or Bulk Pricing?
            </span>
            <h2 style={{ fontSize: "clamp(26px, 3.5vw, 38px)", textTransform: "uppercase", marginTop: 4, color: "#ffffff" }}>
              Talk To Our Power Tools Desk Today
            </h2>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Button variant="dark" size="lg" onClick={() => openWhatsApp()}>
              <MessageCircle size={18} /> Enquire on WhatsApp
            </Button>
            <Link to="/contact" className="btn btn--outline-light btn--lg">
              Send Enquiry Form
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
