import { useCallback, useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { api } from "../../api/client";
import { useToast } from "../../context/contexts";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Pagination from "../../components/ui/Pagination";
import Skeleton from "../../components/ui/Skeleton";

export default function Enquiries() {
  const { success, error } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [notes, setNotes] = useState({});
  const [refreshTick, setRefreshTick] = useState(0);

  const loadEnquiries = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({ status: statusFilter, page: String(page), limit: "20" });
    if (search.trim()) qs.set("search", search.trim());

    api
      .get(`/api/admin/enquiries?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setEnquiries(res.enquiries || []);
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
  }, [error, page, refreshTick, search, statusFilter]);

  const updateEnquiry = async (id, patch) => {
    try {
      await api.patch(`/api/admin/enquiries/${id}`, patch);
      success("Enquiry updated.");
      loadEnquiries();
    } catch (err) {
      error(err.message);
    }
  };

  const deleteEnquiry = async (id) => {
    try {
      await api.del(`/api/admin/enquiries/${id}`);
      success("Enquiry deleted.");
      loadEnquiries();
    } catch (err) {
      error(err.message);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Customer Leads</span>
          <h1>Enquiries &amp; Price Requests</h1>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-tabs">
          {["all", "new", "contacted", "closed"].map((st) => (
            <button
              key={st}
              type="button"
              className={`admin-tab ${statusFilter === st ? "admin-tab--active" : ""}`}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
            >
              {st}
            </button>
          ))}
        </div>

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
              placeholder="Search name, phone, message..."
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
        ) : enquiries.length === 0 ? (
          <div className="empty-state">
            <h3>No Enquiries</h3>
            <p>Contact form and Request Price submissions appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Source / Product</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Owner Note</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enq) => (
                  <tr key={enq._id}>
                    <td>
                      <strong>{enq.name}</strong>
                      <div style={{ fontSize: 12 }}>{enq.phone}</div>
                      {enq.email && (
                        <div style={{ fontSize: 12, color: "var(--color-steel-500)" }}>
                          {enq.email}
                        </div>
                      )}
                    </td>
                    <td>
                      <Badge variant={enq.source === "request-price" ? "yellow" : "info"}>
                        {enq.source}
                      </Badge>
                      {enq.product && (
                        <div style={{ fontSize: 12, marginTop: 4 }}>{enq.product.name}</div>
                      )}
                    </td>
                    <td style={{ maxWidth: 260 }}>{enq.message}</td>
                    <td>
                      <select
                        className="field__control"
                        style={{ width: "auto", padding: "6px 8px" }}
                        value={enq.status}
                        onChange={(e) => updateEnquiry(enq._id, { status: e.target.value })}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <input
                          className="field__control"
                          style={{ minWidth: 140, padding: "6px 8px" }}
                          placeholder="Add note..."
                          value={notes[enq._id] ?? enq.adminNote ?? ""}
                          onChange={(e) =>
                            setNotes((prev) => ({ ...prev, [enq._id]: e.target.value }))
                          }
                        />
                        {notes[enq._id] !== undefined && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => updateEnquiry(enq._id, { adminNote: notes[enq._id] })}
                          >
                            Save
                          </Button>
                        )}
                      </div>
                    </td>
                    <td>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => deleteEnquiry(enq._id)}
                      >
                        <Trash2 size={14} />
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
