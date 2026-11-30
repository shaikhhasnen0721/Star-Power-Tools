import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, ExternalLink, Lock, ShieldCheck } from "lucide-react";
import { api } from "../../api/client";
import { useAuth, useCart, useSettings, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();
  const { settings } = useSettings();
  const { success, error, warning } = useToast();

  const [draft, setDraft] = useState({});
  const [paymentMode, setPaymentMode] = useState("gateway");
  const [processing, setProcessing] = useState(false);

  const form = {
    name: draft.name ?? user?.name ?? "",
    phone: draft.phone ?? user?.phone ?? "",
    email: draft.email ?? user?.email ?? "",
    address: draft.address ?? user?.addresses?.[0]?.address ?? "",
    city: draft.city ?? user?.addresses?.[0]?.city ?? "",
    pincode: draft.pincode ?? user?.addresses?.[0]?.pincode ?? "",
  };

  const handleField = (e) => {
    setDraft((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const applySavedAddress = (addr) => {
    setDraft((prev) => ({
      ...prev,
      address: addr.address,
      city: addr.city,
      pincode: addr.pincode,
    }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cart.length) {
      warning("Your cart is empty.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      error("Please enter a valid 6-digit pincode.");
      return;
    }

    const itemsPayload = cart.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
    }));

    try {
      setProcessing(true);

      // Option B: Direct Razorpay.me Payment Link (@mohammedhasnen)
      if (paymentMode === "link") {
        const res = await api.post("/api/payment/create-link-order", {
          customer: form,
          items: itemsPayload,
        });
        clearCart();
        success("Order created! Complete payment on Razorpay.me.");
        window.open(res.paymentUrl, "_blank", "noopener,noreferrer");
        navigate(
          `/order-success/${res.orderId}?phone=${encodeURIComponent(form.phone.trim())}&payUrl=${encodeURIComponent(res.paymentUrl)}`
        );
        return;
      }

      // Option A: Integrated Razorpay Checkout Gateway
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        error("Unable to load Razorpay payment gateway. You can use the Razorpay.me Link option instead.");
        setProcessing(false);
        return;
      }

      const orderRes = await api.post("/api/payment/create-order", {
        customer: form,
        items: itemsPayload,
      });

      const options = {
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency || "INR",
        name: settings.shopName || "Star Power Tools",
        description: `Order #${orderRes.orderId.slice(-6).toUpperCase()}`,
        order_id: orderRes.razorpayOrderId,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: "#0d9488" },
        handler: async (rzpResponse) => {
          try {
            const verifyRes = await api.post("/api/payment/verify", {
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
            });
            clearCart();
            success("Payment verified! Order confirmed.");
            navigate(
              `/order-success/${verifyRes.orderId}?phone=${encodeURIComponent(form.phone.trim())}`
            );
          } catch (verifyErr) {
            error(verifyErr.message || "Payment verification failed. Contact support.");
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            warning("Payment cancelled. Your cart items are still saved.");
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        error(resp?.error?.description || "Payment failed. Please try again.");
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      error(err.message || "Could not initiate checkout.");
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <section className="section-pad">
        <div className="container">
          <EmptyState
            title="Nothing To Checkout"
            description="Add priced power tools or blades to your cart before checking out."
            action={
              <Link to="/shop" className="btn btn--primary">
                Go to Shop
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section className="section-pad">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">Secure Payment</span>
            <h1>
              Checkout<span>.</span>
            </h1>
          </div>
          {!user && (
            <Link to="/login" className="btn btn--outline btn--sm">
              Have an account? Login
            </Link>
          )}
        </div>

        <form className="two-col-checkout" onSubmit={handleCheckout}>
          <div className="surface-card" style={{ display: "grid", gap: 16 }}>
            <h2 style={{ fontSize: 24, textTransform: "uppercase" }}>Delivery Details</h2>

            {user?.addresses?.length > 0 && (
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--color-steel-500)", marginBottom: 8 }}>
                  SAVED ADDRESSES
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {user.addresses.map((addr, idx) => (
                    <button
                      key={addr._id || idx}
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => applySavedAddress(addr)}
                    >
                      {addr.label}: {addr.city} ({addr.pincode})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              <Input
                label="Full Name *"
                name="name"
                value={form.name}
                onChange={handleField}
                required
              />
              <Input
                label="Phone Number *"
                name="phone"
                value={form.phone}
                onChange={handleField}
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <Input
              label="Email Address (for receipt)"
              name="email"
              type="email"
              value={form.email}
              onChange={handleField}
            />

            <Input
              label="Street Address / Workshop Name *"
              name="address"
              as="textarea"
              rows={2}
              value={form.address}
              onChange={handleField}
              required
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input
                label="City *"
                name="city"
                value={form.city}
                onChange={handleField}
                required
              />
              <Input
                label="Pincode *"
                name="pincode"
                value={form.pincode}
                onChange={handleField}
                maxLength={6}
                required
              />
            </div>
          </div>

          <div className="surface-card" style={{ display: "grid", gap: 16 }}>
            <h2 style={{ fontSize: 24, textTransform: "uppercase" }}>Order Summary</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    fontSize: 13,
                    paddingBottom: 8,
                    borderBottom: "1px solid var(--color-surface-muted)",
                  }}
                >
                  <span>
                    {item.name} × <strong>{item.quantity}</strong>
                  </span>
                  <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 20,
                fontWeight: 800,
                paddingTop: 8,
              }}
            >
              <span>Total Payable</span>
              <span>₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <span className="field__label">Choose Payment Method</span>
              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  padding: 12,
                  borderRadius: 6,
                  border: `2px solid ${paymentMode === "gateway" ? "var(--color-yellow)" : "var(--color-border)"}`,
                  background: paymentMode === "gateway" ? "var(--color-yellow-soft)" : "var(--color-surface)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === "gateway"}
                  onChange={() => setPaymentMode("gateway")}
                  style={{ marginTop: 3 }}
                />
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <CreditCard size={15} /> Razorpay Checkout (Instant Card / UPI / NetBanking)
                  </strong>
                  <span style={{ color: "var(--color-steel-500)", fontSize: 12 }}>
                    Auto-verifies payment and confirms your order immediately.
                  </span>
                </div>
              </label>

              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  padding: 12,
                  borderRadius: 6,
                  border: `2px solid ${paymentMode === "link" ? "var(--color-yellow)" : "var(--color-border)"}`,
                  background: paymentMode === "link" ? "var(--color-yellow-soft)" : "var(--color-surface)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === "link"}
                  onChange={() => setPaymentMode("link")}
                  style={{ marginTop: 3 }}
                />
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <ExternalLink size={15} /> Pay via Razorpay.me Link
                  </strong>
                  <span style={{ color: "var(--color-steel-500)", fontSize: 12 }}>
                    Opens {settings.razorpayMeLink || "https://razorpay.me/@mohammedhasnen"} directly.
                  </span>
                </div>
              </label>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={processing}>
              <Lock size={17} />{" "}
              {processing
                ? "Processing..."
                : paymentMode === "link"
                ? `Place Order & Pay ₹${cartTotal.toLocaleString("en-IN")} via Razorpay.me`
                : `Pay ₹${cartTotal.toLocaleString("en-IN")} with Razorpay`}
            </Button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                color: "var(--color-steel-500)",
              }}
            >
              <ShieldCheck size={16} color="#15803d" />
              <span>Secured by Razorpay Payments.</span>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
