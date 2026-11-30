import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  IndianRupee,
  MessageSquare,
  Package,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { api } from "../../api/client";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";

function MonthlySalesChart({ data = [] }) {
  const maxRevenue = Math.max(1, ...data.map((d) => d.revenue));

  return (
    <div>
      <svg className="sales-chart" viewBox="0 0 600 220" role="img" aria-label="6-month revenue bar chart">
        {data.map((item, idx) => {
          const barWidth = 56;
          const x = 35 + idx * 92;
          const barHeight = Math.max(4, Math.round((item.revenue / maxRevenue) * 145));
          const y = 175 - barHeight;
          return (
            <g key={item.month}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="4"
                fill={item.revenue > 0 ? "#0d9488" : "#e4e4e7"}
              />
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#171717"
              >
                {item.revenue > 0 ? `₹${Math.round(item.revenue / 1000)}k` : "₹0"}
              </text>
              <text
                x={x + barWidth / 2}
                y="198"
                textAnchor="middle"
                fontSize="12"
                fill="#4a4f5a"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/api/admin/stats")
      .then((res) => {
        if (active) setStats(res.stats);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div style={{ display: "grid", gap: 20 }}>
        <div className="kpi-grid">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} height={94} />
          ))}
        </div>
        <Skeleton height={260} />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="empty-state">
        <h3>Dashboard Unavailable</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Overview</span>
          <h1>Owner Dashboard</h1>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/admin/products/new" className="btn btn--primary btn--sm">
            + Add Product
          </Link>
          <Link to="/admin/orders" className="btn btn--outline btn--sm">
            View Orders
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__icon" style={{ background: "var(--color-success-bg)", color: "var(--color-success)" }}>
            <IndianRupee size={22} />
          </div>
          <div>
            <div className="kpi-card__label">Total Paid Revenue</div>
            <div className="kpi-card__value">
              ₹{Number(stats.totalRevenue || 0).toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon" style={{ background: "var(--color-info-bg)", color: "var(--color-info)" }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <div className="kpi-card__label">Orders Today / Month</div>
            <div className="kpi-card__value">
              {stats.ordersToday} / {stats.ordersThisMonth}
            </div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon" style={{ background: "var(--color-warning-bg)", color: "var(--color-warning)" }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <div className="kpi-card__label">Pending Orders</div>
            <div className="kpi-card__value">{stats.pendingOrders}</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon" style={{ background: "var(--color-yellow-soft)", color: "var(--color-yellow-ink)" }}>
            <MessageSquare size={22} />
          </div>
          <div>
            <div className="kpi-card__label">New Enquiries</div>
            <div className="kpi-card__value">{stats.newEnquiries}</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon" style={{ background: "var(--color-danger-bg)", color: "var(--color-danger)" }}>
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="kpi-card__label">Low / Out of Stock</div>
            <div className="kpi-card__value">
              {stats.lowStockCount} / {stats.outOfStockCount}
            </div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon" style={{ background: "var(--color-steel-100)", color: "var(--color-black)" }}>
            <Package size={22} />
          </div>
          <div>
            <div className="kpi-card__label">Total Products</div>
            <div className="kpi-card__value">{stats.totalProducts}</div>
          </div>
        </div>
      </div>

      <div className="admin-two-col">
        <div className="admin-card">
          <h2>6-Month Paid Revenue</h2>
          <MonthlySalesChart data={stats.monthlySales} />
        </div>

        <div className="admin-card">
          <h2>Top Selling Products</h2>
          {stats.topProducts?.length ? (
            <div style={{ display: "grid", gap: 10 }}>
              {stats.topProducts.map((p, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: 8,
                    borderBottom: "1px solid var(--color-steel-100)",
                    fontSize: 13,
                  }}
                >
                  <span>
                    <strong>{p.name}</strong>
                    <small style={{ display: "block", color: "var(--color-steel-500)" }}>
                      {p.unitsSold} units sold
                    </small>
                  </span>
                  <strong>₹{Number(p.revenue).toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "var(--color-steel-500)" }}>
              No paid orders recorded yet.
            </p>
          )}
        </div>
      </div>

      <div className="admin-two-col">
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Recent 5 Orders</h2>
            <Link to="/admin/orders" className="btn btn--outline btn--sm">
              All Orders
            </Link>
          </div>
          {stats.recentOrders?.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table" style={{ minWidth: 460 }}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td>
                        <Link to={`/admin/orders/${o._id}`} style={{ fontWeight: 700, color: "var(--color-info)" }}>
                          #{o._id.slice(-6).toUpperCase()}
                        </Link>
                      </td>
                      <td>{o.customer?.name}</td>
                      <td>
                        <Badge variant={o.orderStatus === "cancelled" ? "danger" : "yellow"}>
                          {o.orderStatus}
                        </Badge>
                      </td>
                      <td>₹{Number(o.totalAmount).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "var(--color-steel-500)" }}>No orders yet.</p>
          )}
        </div>

        <div className="admin-card">
          <h2>Stock Alerts &amp; Category Mix</h2>
          {stats.lowStockProducts?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ fontSize: 12, color: "var(--color-warning)" }}>LOW STOCK</strong>
              <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
                {stats.lowStockProducts.slice(0, 5).map((p) => (
                  <Link
                    key={p._id}
                    to={`/admin/products/${p._id}/edit`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                      padding: "6px 8px",
                      background: "var(--color-warning-bg)",
                      borderRadius: 4,
                    }}
                  >
                    <span>{p.name}</span>
                    <strong>{p.stock} left</strong>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <strong style={{ fontSize: 12, color: "var(--color-steel-500)" }}>
            PRODUCTS BY CATEGORY
          </strong>
          <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
            {stats.categoryCounts?.map((c) => (
              <div
                key={c.category}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  paddingBottom: 4,
                  borderBottom: "1px solid var(--color-steel-100)",
                }}
              >
                <span>{c.category}</span>
                <strong>{c.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
