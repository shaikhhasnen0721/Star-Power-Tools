import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle2, Copy, ExternalLink, PackageSearch } from "lucide-react";
import { api } from "../../api/client";
import { useSettings, useToast } from "../../context/contexts";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";

export default function OrderSuccess() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const phone = searchParams.get("phone") || "";
  const payUrlParam = searchParams.get("payUrl") || "";
  const { settings } = useSettings();
  const { success } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : "";
    api
      .get(`/api/orders/${id}${qs}`)
      .then((res) => {
        if (active) setOrder(res.order);
      })
      .catch(() => {
        if (active) setOrder(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, phone]);

  const copyId = () => {
    navigator.clipboard?.writeText(id);
    success("Order ID copied!");
  };

  const razorpayMeBase = (
    settings.razorpayMeLink || "https://razorpay.me/@mohammedhasnen"
  ).replace(/\/+$/, "");
  const fallbackPayUrl = order
    ? `${razorpayMeBase}/${Math.round(order.totalAmount || 0)}`
    : razorpayMeBase;
  const effectivePayUrl = payUrlParam || fallbackPayUrl;
  const showPayLinkCard =
    Boolean(payUrlParam) ||
    (order?.paymentMethod === "razorpay_link" && order?.paymentStatus === "pending");

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="surface-card" style={{ textAlign: "center" }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              background: "var(--color-success-bg)",
              color: "var(--color-success)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 16px",
            }}
          >
            <CheckCircle2 size={34} />
          </div>

          <span className="eyebrow">
            {showPayLinkCard ? "Order Recorded — Complete Payment" : "Order Confirmed"}
          </span>
          <h1 style={{ fontSize: 36, textTransform: "uppercase", marginTop: 6 }}>
            Thank You For Your Order!
          </h1>
          <p style={{ color: "var(--color-steel-500)", marginTop: 8 }}>
            Keep your Order ID below to track delivery status anytime.
          </p>

          {showPayLinkCard && (
            <div
              style={{
                marginTop: 18,
                padding: 16,
                borderRadius: 8,
                background: "var(--color-yellow-soft)",
                border: "1px solid var(--color-yellow)",
                display: "grid",
                gap: 10,
                justifyItems: "center",
              }}
            >
              <strong style={{ fontSize: 14, color: "var(--color-yellow-ink)" }}>
                Complete your payment via Razorpay.me ({razorpayMeBase})
              </strong>
              <a
                href={effectivePayUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn--primary"
              >
                <ExternalLink size={16} /> Pay Now on Razorpay.me
              </a>
              <a
                href={razorpayMeBase}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 12, color: "var(--color-steel-700)", textDecoration: "underline" }}
              >
                Open {razorpayMeBase}
              </a>
            </div>
          )}

          <div
            style={{
              margin: "20px auto",
              padding: "12px 16px",
              borderRadius: 8,
              background: "var(--color-surface-muted)",
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <code style={{ fontWeight: 700, fontSize: 14 }}>{id}</code>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={copyId}
            >
              <Copy size={14} /> Copy ID
            </button>
          </div>

          {loading ? (
            <Skeleton height={120} />
          ) : order ? (
            <div style={{ textAlign: "left", marginTop: 18, borderTop: "1px solid var(--color-border)", paddingTop: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                  Payment: {order.paymentStatus}
                </Badge>
                <Badge variant="yellow">Status: {order.orderStatus}</Badge>
              </div>
              {order.items?.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 14,
                    paddingBlock: 6,
                    borderBottom: "1px solid var(--color-surface-muted)",
                  }}
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, marginTop: 12 }}>
                <span>Total {order.paymentStatus === "paid" ? "Paid" : "Payable"}</span>
                <span>₹{Number(order.totalAmount).toLocaleString("en-IN")}</span>
              </div>
            </div>
          ) : null}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 26 }}>
            <Link to={`/track-order?orderId=${encodeURIComponent(id)}`} className="btn btn--primary">
              <PackageSearch size={17} /> Track Order
            </Link>
            <Link to="/shop" className="btn btn--outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
