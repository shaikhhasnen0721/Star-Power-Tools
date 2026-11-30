import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, MessageSquareQuote, Star } from "lucide-react";
import { resolveAssetUrl } from "../../api/client";
import { useCart } from "../../context/contexts";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import RequestPriceModal from "./RequestPriceModal";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [quoteOpen, setQuoteOpen] = useState(false);

  const id = product._id || product.id;
  const hasOnlinePrice = typeof product.price === "number" && product.price > 0;
  const stock = Number(product.stock || 0);
  const lowThreshold = Number(product.lowStockThreshold ?? 5);
  const discountPct =
    hasOnlinePrice && product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const getStockBadge = () => {
    if (!hasOnlinePrice) return <Badge variant="yellow">Quote Only</Badge>;
    if (stock <= 0) return <Badge variant="danger">Out of Stock</Badge>;
    if (stock <= lowThreshold) return <Badge variant="warning">Low Stock ({stock})</Badge>;
    return <Badge variant="success">In Stock</Badge>;
  };

  return (
    <>
      <article className="product-card">
        <Link to={`/product/${id}`} className="product-card__media">
          <img
            src={resolveAssetUrl(product.image || product.images?.[0])}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/Drill-Machine.jpg";
            }}
          />
          <div className="product-card__badges">
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {product.featured && (
                <Badge variant="yellow">
                  <Star size={11} fill="currentColor" /> Top Pick
                </Badge>
              )}
              {discountPct > 0 && (
                <span className="product-card__discount">-{discountPct}%</span>
              )}
            </div>
            {getStockBadge()}
          </div>
        </Link>

        <div className="product-card__body">
          <div className="product-card__meta">
            <span>{product.category}</span>
            <span className="product-card__brand">{product.brand}</span>
          </div>

          <Link to={`/product/${id}`} className="product-card__title">
            {product.name}
          </Link>

          {product.specs?.length > 0 && (
            <div className="product-card__specs">
              {product.specs.slice(0, 2).map((spec, idx) => (
                <span key={spec.key + idx} className="product-card__spec-pill">
                  {spec.value}
                </span>
              ))}
            </div>
          )}

          <div className="product-card__pricing">
            {hasOnlinePrice ? (
              <>
                <span className="product-card__price">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <>
                    <span className="product-card__mrp">
                      ₹{product.mrp.toLocaleString("en-IN")}
                    </span>
                    <span className="product-card__save">
                      Save ₹{(product.mrp - product.price).toLocaleString("en-IN")}
                    </span>
                  </>
                )}
              </>
            ) : (
              <span className="product-card__price product-card__price--quote">
                {product.priceLabel || "Request Price"}
              </span>
            )}
          </div>

          <div className="product-card__actions">
            {hasOnlinePrice && stock > 0 ? (
              <Button variant="dark" size="sm" fullWidth onClick={() => addToCart(product, 1)}>
                <ShoppingCart size={15} /> Add to Cart
              </Button>
            ) : (
              <Button variant="primary" size="sm" fullWidth onClick={() => setQuoteOpen(true)}>
                <MessageSquareQuote size={15} /> Request Price
              </Button>
            )}
          </div>
        </div>
      </article>

      <RequestPriceModal
        product={product}
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
      />
    </>
  );
}
