import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Edit, Plus, Search, Trash2 } from "lucide-react";
import { api, resolveAssetUrl } from "../../api/client";
import { useSettings, useToast } from "../../context/contexts";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import Skeleton from "../../components/ui/Skeleton";

export default function Products() {
  const { categories } = useSettings();
  const { success, error } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [stockDrafts, setStockDrafts] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadProducts = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({
      includeInactive: "true",
      page: String(page),
      limit: "20",
    });
    if (search.trim()) qs.set("search", search.trim());
    if (category !== "all") qs.set("category", category);
    if (stockFilter !== "all") qs.set("inStock", stockFilter);

    api
      .get(`/api/products?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.products || []);
        setPages(res.pages || 1);
        setTotal(res.total || 0);
      })
      .catch((err) => {
        if (active) error(err.message || "Unable to fetch products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, error, page, refreshTick, search, stockFilter]);

  const saveQuickStock = async (productId) => {
    const val = Number(stockDrafts[productId]);
    if (!Number.isInteger(val) || val < 0) {
      error("Enter a valid non-negative integer for stock.");
      return;
    }
    try {
      await api.patch(`/api/products/${productId}/stock`, { stock: val });
      success("Stock updated.");
      setStockDrafts((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      loadProducts();
    } catch (err) {
      error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.del(`/api/products/${deleteTarget._id}`);
      success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      error(err.message);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Inventory Management</span>
          <h1>Products ({total})</h1>
        </div>
        <Link to="/admin/products/new" className="btn btn--primary">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      <div className="admin-card">
        <div className="admin-toolbar">
          <div style={{ display: "flex", gap: 8, flex: "1 1 260px", maxWidth: 360, position: "relative" }}>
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
              placeholder="Search name, SKU, brand..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select
              className="field__control"
              style={{ width: "auto" }}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id || c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="field__control"
              style={{ width: "auto" }}
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by stock"
            >
              <option value="all">All Stock Levels</option>
              <option value="true">In Stock (&gt; 0)</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock (0)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Skeleton height={240} />
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No Products Found</h3>
            <p>Try clearing filters or add a new product.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Quick Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const hasDraft = stockDrafts[p._id] !== undefined;
                  return (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <img
                            src={resolveAssetUrl(p.image || p.images?.[0])}
                            alt={p.name}
                            style={{
                              width: 44,
                              height: 44,
                              objectFit: "contain",
                              background: "#f4f4f5",
                              borderRadius: 4,
                            }}
                          />
                          <div>
                            <strong style={{ display: "block" }}>{p.name}</strong>
                            <small style={{ color: "var(--color-steel-500)" }}>
                              {p.brand} {p.sku ? `· ${p.sku}` : ""}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>
                        {p.price != null ? (
                          <strong>₹{Number(p.price).toLocaleString("en-IN")}</strong>
                        ) : (
                          <span style={{ color: "var(--color-steel-500)" }}>
                            {p.priceLabel || "Request Price"}
                          </span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <input
                            type="number"
                            min="0"
                            className="field__control"
                            style={{ width: 76, padding: "5px 8px" }}
                            value={hasDraft ? stockDrafts[p._id] : p.stock ?? 0}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({ ...prev, [p._id]: e.target.value }))
                            }
                            aria-label={`Stock for ${p.name}`}
                          />
                          {hasDraft && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => saveQuickStock(p._id)}
                              title="Save stock"
                            >
                              <Check size={14} />
                            </Button>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                          <Badge variant={p.isActive !== false ? "success" : "neutral"}>
                            {p.isActive !== false ? "Active" : "Hidden"}
                          </Badge>
                          {p.featured && <Badge variant="yellow">Featured</Badge>}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <Link
                            to={`/admin/products/${p._id}/edit`}
                            className="btn btn--outline btn--sm"
                          >
                            <Edit size={13} /> Edit
                          </Link>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteTarget(p)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product?"
      >
        <p style={{ fontSize: 14, marginBottom: 20 }}>
          Are you sure you want to permanently delete{" "}
          <strong>{deleteTarget?.name}</strong>?
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete Product
          </Button>
        </div>
      </Modal>
    </div>
  );
}
