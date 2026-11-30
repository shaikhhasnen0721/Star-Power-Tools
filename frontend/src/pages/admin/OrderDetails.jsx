import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Printer, Save } from "lucide-react";
import { api } from "../../api/client";
import { useSettings, useToast } from "../../context/contexts";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function OrderDetails() {
  const { id } = useParams();
  const { settings } = useSettings();
  const { success, error } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("pending");
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [note, setNote] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/api/admin/orders/${id}`)
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
        setStatus(res.order.orderStatus);
        setPaymentStatus(res.order.paymentStatus);
        setAdminNote(res.order.adminNote || "");
      })
      .catch((err) => {
        if (active) error(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [error, id]);

  const handleStatusSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.patch(`/api/admin/orders/${id}/status`, {
        orderStatus: status,
        paymentStatus,
        note,
        adminNote,
      });
      setOrder(res.order);
      setNote("");
      success("Order status updated.");
    } catch (err) {
      error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton height={360} />;
  if (!order) return <div className="empty-state"><h3>Order Not Found</h3></div>;

  return (
    <div>
      <div className="admin-page-header no-print">
        <div>
          <Link
            to="/admin/orders"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}
          >
            <ArrowLeft size={14} /> Back to Orders
          </Link>
          <h1 style={{ marginTop: 6 }}>Order #{order._id.slice(-8).toUpperCase()}</h1>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer size={16} /> Print Packing Slip
        </Button>
      </div>

      {/* Printable Invoice / Packing Slip */}
      <div className="admin-card">
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16, paddingBottom: 16, borderBottom: "1px solid var(--color-steel-200)" }}>
          <div>
            <strong style={{ fontSize: 20, fontFamily: "var(--font-display)" }}>
              {settings.shopName}
            </strong>
            <p style={{ fontSize: 12, color: "var(--color-steel-500)" }}>{settings.address}</p>
            <p style={{ fontSize: 12, color: "var(--color-steel-500)" }}>
              {settings.phone} · {settings.email}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "var(--color-steel-500)" }}>ORDER ID</div>
            <code>{order._id}</code>
            <div style={{ fontSize: 12, color: "var(--color-steel-500)", marginTop: 4 }}>
              Placed: {new Date(order.createdAt).toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20, marginBlock: 20 }}>
          <div>
            <strong style={{ fontSize: 12, color: "var(--color-steel-500)" }}>SHIPPING TO</strong>
            <p style={{ fontWeight: 700, marginTop: 4 }}>{order.customer?.name}</p>
            <p style={{ fontSize: 13 }}>{order.customer?.phone}</p>
            {order.customer?.email && <p style={{ fontSize: 13 }}>{order.customer.email}</p>}
            <p style={{ fontSize: 13, marginTop: 4 }}>
              {order.customer?.address}, {order.customer?.city} - {order.customer?.pincode}
            </p>
          </div>
          <div>
            <strong style={{ fontSize: 12, color: "var(--color-steel-500)" }}>PAYMENT</strong>
            <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
              <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                {order.paymentStatus}
              </Badge>
              <Badge variant={order.orderStatus === "cancelled" ? "danger" : "yellow"}>
                {order.orderStatus}
              </Badge>
            </div>
            <p style={{ fontSize: 12, marginTop: 8 }}>
              Razorpay Order: <code>{order.razorpayOrderId}</code>
            </p>
            {order.razorpayPaymentId && (
              <p style={{ fontSize: 12 }}>
                Payment ID: <code>{order.razorpayPaymentId}</code>
              </p>
            )}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table" style={{ minWidth: 500 }}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit Price</th>
                <th>Qty</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>₹{Number(item.price).toLocaleString("en-IN")}</td>
                  <td>{item.quantity}</td>
                  <td>
                    <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14, fontSize: 20, fontWeight: 800 }}>
          Total: ₹{Number(order.totalAmount).toLocaleString("en-IN")}
        </div>
      </div>

      {/* Status Management */}
      <div className="admin-two-col no-print">
        <form className="admin-card" onSubmit={handleStatusSave} style={{ display: "grid", gap: 14 }}>
          <h2>Update Order &amp; Payment Status</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input
              label="Order Status"
              as="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.toUpperCase()}
                </option>
              ))}
            </Input>
            <Input
              label="Payment Status"
              as="select"
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
            >
              <option value="pending">PENDING</option>
              <option value="paid">PAID</option>
              <option value="failed">FAILED</option>
            </Input>
          </div>
          <Input
            label="Customer Status Update Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Dispatched via BlueDart AWB #12345"
          />
          <Input
            label="Internal Admin Note"
            as="textarea"
            rows={2}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
          />
          <Button type="submit" variant="primary" disabled={saving}>
            <Save size={16} /> {saving ? "Updating..." : "Save Status"}
          </Button>
        </form>

        <div className="admin-card">
          <h2>Status History</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {(order.statusHistory || []).map((entry, idx) => (
              <div
                key={idx}
                style={{
                  padding: 10,
                  borderRadius: 6,
                  background: "var(--color-steel-100)",
                  fontSize: 13,
                }}
              >
                <strong style={{ textTransform: "uppercase", fontSize: 11 }}>{entry.status}</strong>
                <p>{entry.note}</p>
                <small style={{ color: "var(--color-steel-500)" }}>
                  {new Date(entry.at).toLocaleString("en-IN")}
                </small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
