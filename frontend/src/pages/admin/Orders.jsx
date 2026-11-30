import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Search } from "lucide-react";
import { api } from "../../api/client";
import { useToast } from "../../context/contexts";
import Badge from "../../components/ui/Badge";
import Pagination from "../../components/ui/Pagination";
import Skeleton from "../../components/ui/Skeleton";

const STATUS_TABS = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function Orders() {
  const { error } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderStatus, setOrderStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({
      orderStatus,
      page: String(page),
      limit: "20",
    });
    if (search.trim()) qs.set("search", search.trim());

    api
      .get(`/api/admin/orders?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setOrders(res.orders || []);
        setPages(res.pages || 1);
        setTotal(res.total || 0);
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
  }, [error, orderStatus, page, search]);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Order Fulfillment</span>
          <h1>Orders ({total})</h1>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-tabs">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              type="button"
              className={`admin-tab ${orderStatus === status ? "admin-tab--active" : ""}`}
              onClick={() => {
                setOrderStatus(status);
                setPage(1);
              }}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="admin-toolbar">
          <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 380 }}>
            <Search
              size={15}
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--color-steel-500)",
              }}
            />
            <input
              type="search"
              className="field__control"
              style={{ paddingLeft: 32 }}
              placeholder="Search Order ID, customer name, or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {loading ? (
          <Skeleton height={220} />
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h3>No Orders Found</h3>
            <p>Orders matching your current status tab or search will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <code>#{o._id.slice(-8).toUpperCase()}</code>
                    </td>
                    <td>
                      <strong>{o.customer?.name}</strong>
                      <small style={{ display: "block", color: "var(--color-steel-500)" }}>
                        {o.customer?.phone} · {o.customer?.city}
                      </small>
                    </td>
                    <td>{o.items?.length || 0}</td>
                    <td>
                      <strong>₹{Number(o.totalAmount).toLocaleString("en-IN")}</strong>
                    </td>
                    <td>
                      <Badge
                        variant={
                          o.paymentStatus === "paid"
                            ? "success"
                            : o.paymentStatus === "failed"
                            ? "danger"
                            : "warning"
                        }
                      >
                        {o.paymentStatus}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={o.orderStatus === "cancelled" ? "danger" : "yellow"}>
                        {o.orderStatus}
                      </Badge>
                    </td>
                    <td>{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                    <td>
                      <Link to={`/admin/orders/${o._id}`} className="btn btn--outline btn--sm">
                        <Eye size={13} /> Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>
    </div>
  );
}
