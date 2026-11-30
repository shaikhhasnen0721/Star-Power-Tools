import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../../context/contexts";
import { resolveAssetUrl } from "../../api/client";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import QuantitySelector from "../../components/product/QuantitySelector";

export default function Cart() {
  const navigate = useNavigate();
  const { cart, cartTotal, cartCount, updateQuantity, removeFromCart, clearCart } = useCart();

  return (
    <section className="section-pad">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">Order Review</span>
            <h1>
              Your Shopping Cart<span>.</span>
            </h1>
          </div>
          {cart.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              Clear Cart
            </Button>
          )}
        </div>

        {cart.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag size={28} />}
            title="Your Cart Is Empty"
            description="Browse our power tools, machines, and cutting blades to add items."
            action={
              <Link to="/shop" className="btn btn--primary">
                Browse Catalogue
              </Link>
            }
          />
        ) : (
          <div className="two-col-checkout">
            <div className="surface-card" style={{ display: "grid", gap: 16 }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 16,
                    alignItems: "center",
                    paddingBottom: 16,
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <img
                    src={resolveAssetUrl(item.image)}
                    alt={item.name}
                    style={{
                      width: 84,
                      height: 84,
                      objectFit: "contain",
                      background: "var(--color-surface-muted)",
                      borderRadius: 6,
                      padding: 6,
                    }}
                  />
                  <div style={{ flex: "1 1 200px" }}>
                    <Link to={`/product/${item.id}`} style={{ fontWeight: 700, fontSize: 15 }}>
                      {item.name}
                    </Link>
                    <p style={{ fontSize: 13, color: "var(--color-steel-500)", marginTop: 2 }}>
                      {item.brand} · ₹{Number(item.price).toLocaleString("en-IN")} each
                    </p>
                  </div>
                  <QuantitySelector
                    value={item.quantity}
                    max={item.stock}
                    onChange={(qty) => updateQuantity(item.id, qty)}
                  />
                  <strong style={{ minWidth: 90, textAlign: "right", fontSize: 16 }}>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--color-danger)",
                      padding: 6,
                    }}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>

            <div className="surface-card" style={{ display: "grid", gap: 16 }}>
              <h2 style={{ fontSize: 24, textTransform: "uppercase" }}>Order Summary</h2>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span>Items ({cartCount})</span>
                <span>₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: 14,
                  borderTop: "1px solid var(--color-border)",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                <span>Total</span>
                <span>₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>
              <Button variant="primary" size="lg" fullWidth onClick={() => navigate("/checkout")}>
                Proceed to Checkout <ArrowRight size={17} />
              </Button>
              <Link to="/shop" className="btn btn--outline btn--full">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
