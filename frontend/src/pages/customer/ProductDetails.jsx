import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChevronRight,
  FileText,
  MessageCircle,
  MessageSquareQuote,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { api, resolveAssetUrl } from "../../api/client";
import { useCart, useSettings } from "../../context/contexts";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import QuantitySelector from "../../components/product/QuantitySelector";
import ProductGrid from "../../components/product/ProductGrid";
import RequestPriceModal from "../../components/product/RequestPriceModal";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { openWhatsApp } = useSettings();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quoteOpen, setQuoteOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/api/products/${id}`)
      .then((res) => {
        if (!active) return;
        const p = res.product;
        setProduct(p);
        setSelectedImage(p.images?.[0] || p.image || "");
        setQuantity(1);
        setError("");
        return api.get(
          `/api/products?category=${encodeURIComponent(p.category)}&limit=5`
        );
      })
      .then((relRes) => {
        if (!active || !relRes) return;
        setRelated((relRes.products || []).filter((item) => item._id !== id).slice(0, 4));
      })
      .catch((err) => {
        if (active) setError(err.message || "Product not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container section-pad">
        <div className="pdp-grid">
          <Skeleton height={380} />
          <div style={{ display: "grid", gap: 16 }}>
            <Skeleton height={22} width="40%" />
            <Skeleton height={44} width="85%" />
            <Skeleton height={36} width="35%" />
            <Skeleton height={120} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section-pad">
        <div className="empty-state">
          <h3>Product Not Found</h3>
          <p>{error || "This tool may have been removed or is unavailable."}</p>
          <Link to="/shop" className="btn btn--primary">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.images?.length
    ? product.images
    : product.image
    ? [product.image]
    : ["/images/Drill-Machine.jpg"];
  const hasPrice = typeof product.price === "number" && product.price > 0;
  const stock = Number(product.stock || 0);
  const discountPct =
    hasPrice && product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <section className="section-pad">
      <div className="container">
        <nav
          aria-label="Breadcrumb"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
            fontSize: 13,
            marginBottom: 20,
            color: "var(--color-steel-500)",
          }}
        >
          <Link to="/" style={{ fontWeight: 600 }}>Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" style={{ fontWeight: 600 }}>Shop</Link>
          <ChevronRight size={14} />
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            style={{ fontWeight: 600 }}
          >
            {product.category}
          </Link>
          <ChevronRight size={14} />
          <span style={{ color: "var(--color-black)", fontWeight: 600 }}>{product.name}</span>
        </nav>

        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div className="pdp-main-image">
              <img
                src={resolveAssetUrl(selectedImage || gallery[0])}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/Drill-Machine.jpg";
                }}
              />
            </div>

            {gallery.length > 1 && (
              <div className="pdp-thumbs">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    className={`pdp-thumb ${selectedImage === imgUrl ? "pdp-thumb--active" : ""}`}
                    onClick={() => setSelectedImage(imgUrl)}
                  >
                    <img src={resolveAssetUrl(imgUrl)} alt={`${product.name} view ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <Badge variant="yellow">{product.category}</Badge>
              <Badge variant="neutral">{product.brand}</Badge>
              {product.sku && <Badge variant="neutral">SKU: {product.sku}</Badge>}
            </div>

            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", textTransform: "uppercase" }}>
              {product.name}
            </h1>

            <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
              {hasPrice ? (
                <>
                  <strong style={{ fontSize: 36, fontFamily: "var(--font-display)" }}>
                    ₹{product.price.toLocaleString("en-IN")}
                  </strong>
                  {product.mrp && product.mrp > product.price && (
                    <>
                      <span style={{ fontSize: 18, color: "var(--color-steel-500)", textDecoration: "line-through" }}>
                        ₹{product.mrp.toLocaleString("en-IN")}
                      </span>
                      <Badge variant="success">
                        Save ₹{(product.mrp - product.price).toLocaleString("en-IN")} ({discountPct}% OFF)
                      </Badge>
                    </>
                  )}
                </>
              ) : (
                <strong style={{ fontSize: 26, color: "var(--color-yellow-ink)" }}>
                  {product.priceLabel || "Price on Request"}
                </strong>
              )}
            </div>

            {hasPrice && (
              <p style={{ fontSize: 12, color: "var(--color-steel-500)", marginTop: -8 }}>
                Inclusive of all taxes · GST Tax Invoice available for workshops &amp; businesses
              </p>
            )}

            <div>
              {!hasPrice ? (
                <Badge variant="yellow">Available on Quote</Badge>
              ) : stock > 0 ? (
                <Badge variant="success">In Stock ({stock} units ready)</Badge>
              ) : (
                <Badge variant="danger">Currently Out of Stock</Badge>
              )}
            </div>

            {product.description && (
              <p style={{ fontSize: 15, color: "var(--color-steel-700)", lineHeight: 1.7 }}>
                {product.description}
              </p>
            )}

            {hasPrice && stock > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 6 }}>
                <QuantitySelector value={quantity} max={stock} onChange={setQuantity} />
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => addToCart(product, quantity)}
                  style={{ flex: "1 1 200px" }}
                >
                  <ShoppingCart size={18} /> Add to Cart
                </Button>
              </div>
            ) : (
              <Button variant="primary" size="lg" onClick={() => setQuoteOpen(true)}>
                <MessageSquareQuote size={18} /> Request Best Price
              </Button>
            )}

            <Button variant="outline" onClick={() => openWhatsApp(product.name)}>
              <MessageCircle size={17} /> Ask on WhatsApp About This Tool
            </Button>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 10,
                padding: 14,
                borderRadius: 8,
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                fontSize: 12,
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600 }}>
                <Truck size={16} color="#0d9488" /> 24–48h Dispatch
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600 }}>
                <ShieldCheck size={16} color="#0d9488" /> Genuine Brand Warranty
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 600 }}>
                <FileText size={16} color="#0d9488" /> GST Invoice Ready
              </span>
            </div>

            {product.specs?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h2 style={{ fontSize: 22, textTransform: "uppercase", marginBottom: 10 }}>
                  Technical Specifications
                </h2>
                <table className="specs-table">
                  <tbody>
                    {product.specs.map((spec, idx) => (
                      <tr key={spec.key + idx}>
                        <th>{spec.key}</th>
                        <td>{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: 64 }}>
            <div className="section-header">
              <div>
                <span className="eyebrow">Same Category</span>
                <h2>
                  Related Equipment<span>.</span>
                </h2>
              </div>
            </div>
            <ProductGrid products={related} columns={4} />
          </div>
        )}
      </div>

      <RequestPriceModal
        product={product}
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
      />
    </section>
  );
}
