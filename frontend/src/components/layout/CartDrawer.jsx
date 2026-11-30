import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCart } from "../../context/contexts";
import { resolveAssetUrl } from "../../api/client";
import Button from "../ui/Button";
import QuantitySelector from "../product/QuantitySelector";

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    cart,
    cartTotal,
    cartCount,
    drawerOpen,
    setDrawerOpen,
    removeFromCart,
    updateQuantity,
  } = useCart();

  const handleCheckout = () => {
    setDrawerOpen(false);
    navigate("/checkout");
  };

  return (
    <>
      <div
        className={`drawer-overlay ${drawerOpen ? "drawer-overlay--open" : ""}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`drawer-panel drawer-panel--right ${drawerOpen ? "drawer-panel--open" : ""}`}
        aria-label="Shopping cart drawer"
      >
        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <p style={{ fontSize: 13, color: "var(--color-steel-500)" }}>
              {cartCount} {cartCount === 1 ? "item" : "items"} selected
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 16px" }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 12,
                  background: "var(--color-yellow-soft)",
                  color: "var(--color-yellow-ink)",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 14px",
                }}
              >
                <ShoppingBag size={28} />
              </div>
              <h3 style={{ fontSize: 22, textTransform: "uppercase", marginBottom: 6 }}>
                Your Cart Is Empty
              </h3>
              <p style={{ fontSize: 13, color: "var(--color-steel-500)", marginBottom: 20 }}>
                Explore our industrial power tools and cutting blades to get started.
              </p>
              <Button
                variant="dark"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate("/shop");
                }}
              >
                Browse Shop
              </Button>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-drawer-item" key={item.id}>
                <img
                  src={resolveAssetUrl(item.image)}
                  alt={item.name}
                  className="cart-drawer-item__img"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/product/${item.id}`}
                    onClick={() => setDrawerOpen(false)}
                    style={{ fontWeight: 600, fontSize: 14, display: "block", marginBottom: 4 }}
                  >
                    {item.name}
                  </Link>
                  <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <QuantitySelector
                      value={item.quantity}
                      max={item.stock}
                      onChange={(qty) => updateQuantity(item.id, qty)}
                    />
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "var(--color-danger)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 14, color: "var(--color-steel-700)" }}>Subtotal</span>
              <strong style={{ fontSize: 22, fontFamily: "var(--font-display)" }}>
                ₹{cartTotal.toLocaleString("en-IN")}
              </strong>
            </div>
            <p style={{ fontSize: 12, color: "var(--color-steel-500)", marginBottom: 14 }}>
              GST &amp; verified Razorpay payment handled securely at checkout.
            </p>
            <div style={{ display: "grid", gap: 8 }}>
              <Button variant="primary" fullWidth onClick={handleCheckout}>
                Proceed to Checkout <ArrowRight size={16} />
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  setDrawerOpen(false);
                  navigate("/cart");
                }}
              >
                View Full Cart
              </Button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
