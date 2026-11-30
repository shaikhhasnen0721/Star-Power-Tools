import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, PackageSearch, XCircle } from "lucide-react";
import { api } from "../../api/client";
import { useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const { error } = useToast();

  const [orderId, setOrderId] = useState(searchParams.get("orderId") || "");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post("/api/orders/track", {
        orderId: orderId.trim(),
        phone: phone.trim(),
      });
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      error(err.message || "Order not found.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order ? STEPS.indexOf(order.orderStatus) : -1;

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: 860 }}>
        <div className="section-header">
          <div>
            <span className="eyebrow">Order Status Lookup</span>
            <h1>
              Track Your Order<span>.</span>
            </h1>
          </div>
        </div>

        <form
          onSubmit={handleTrack}
          className="surface-card"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
            alignItems: "end",
            marginBottom: 28,
          }}
        >
          <Input
            label="Order ID *"
            name="orderId"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="24-character Order ID"
            required
          />
          <Input
            label="Phone Number *"
            name="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone used at checkout"
            required
          />
          <Button type="submit" variant="primary" disabled={loading}>
            <PackageSearch size={17} /> {loading ? "Searching..." : "Track Order"}
          </Button>
        </form>

        {order && (
          <div className="surface-card">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <span style={{ fontSize: 12, color: "var(--color-steel-500)" }}>ORDER ID</span>
                <h2 style={{ fontSize: 22 }}>{order._id}</h2>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                  Payment: {order.paymentStatus}
                </Badge>
                <Badge variant={order.orderStatus === "cancelled" ? "danger" : "yellow"}>
                  Status: {order.orderStatus}
                </Badge>
              </div>
            </div>

            {order.orderStatus === "cancelled" ? (
              <div
                style={{
                  marginBlock: 20,
                  padding: 14,
                  borderRadius: 8,
                  background: "var(--color-danger-bg)",
                  color: "var(--color-danger)",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontWeight: 600,
                }}
              >
                <XCircle size={20} /> This order was cancelled.
              </div>
            ) : (
              <div className="order-timeline">
                {STEPS.map((step, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div
                      key={step}
                      className={`timeline-step ${done ? "timeline-step--done" : ""}`}
                    >
                      <CheckCircle2 size={16} />
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24, marginTop: 18 }}>
              <div>
                <h3 style={{ fontSize: 18, textTransform: "uppercase", marginBottom: 10 }}>
                  Ordered Items
                </h3>
                {order.items?.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                      paddingBlock: 8,
                      borderBottom: "1px solid var(--color-surface-muted)",
                    }}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontWeight: 800 }}>
                  <span>Total</span>
                  <span>₹{Number(order.totalAmount).toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: 18, textTransform: "uppercase", marginBottom: 10 }}>
                  Status Timeline Log
                </h3>
                <div style={{ display: "grid", gap: 10 }}>
                  {order.statusHistory?.map((entry, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: 10,
                        borderRadius: 6,
                        background: "var(--color-surface-muted)",
                        fontSize: 13,
                      }}
                    >
                      <strong style={{ textTransform: "uppercase", fontSize: 11 }}>
                        {entry.status}
                      </strong>
                      <p style={{ marginTop: 2 }}>{entry.note}</p>
                      <small style={{ color: "var(--color-steel-500)" }}>
                        {new Date(entry.at).toLocaleString("en-IN")}
                      </small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
