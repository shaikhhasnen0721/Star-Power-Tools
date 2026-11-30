import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api } from "../../api/client";
import { useToast } from "../../context/contexts";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Pagination from "../../components/ui/Pagination";
import Skeleton from "../../components/ui/Skeleton";

export default function Customers() {
  const { success, error } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadCustomers = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({ page: String(page), limit: "20" });
    if (search.trim()) qs.set("search", search.trim());

    api
      .get(`/api/admin/customers?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setCustomers(res.customers || []);
        setPages(res.pages || 1);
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
  }, [error, page, refreshTick, search]);

  const toggleStatus = async (customer) => {
    try {
      await api.patch(`/api/admin/customers/${customer._id}/status`, {
        isActive: !customer.isActive,
      });
      success(`Customer ${customer.isActive ? "deactivated" : "activated"}.`);
      loadCustomers();
    } catch (err) {
      error(err.message);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Registered Accounts</span>
          <h1>Customers</h1>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-toolbar">
          <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 360 }}>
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
              placeholder="Search customer name, email, phone..."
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
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <h3>No Registered Customers</h3>
            <p>Customers who register on the storefront will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: 12, color: "var(--color-steel-500)" }}>{c.email}</div>
                    </td>
                    <td>{c.phone || "—"}</td>
                    <td>{c.orderCount}</td>
                    <td>
                      <strong>₹{Number(c.totalSpent || 0).toLocaleString("en-IN")}</strong>
                    </td>
                    <td>
                      <Badge variant={c.isActive ? "success" : "danger"}>
                        {c.isActive ? "Active" : "Deactivated"}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        variant={c.isActive ? "danger" : "outline"}
                        size="sm"
                        onClick={() => toggleStatus(c)}
                      >
                        {c.isActive ? "Deactivate" : "Activate"}
                      </Button>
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
