import { useCallback, useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { api } from "../../api/client";
import { useSettings, useToast } from "../../context/contexts";
import CategoryIcon from "../../components/ui/CategoryIcon";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";

const ICON_OPTIONS = [
  "Drill",
  "Disc",
  "Disc3",
  "Scissors",
  "CircleDot",
  "Wind",
  "Hammer",
  "Wrench",
  "Cog",
  "Zap",
];

const EMPTY_CATEGORY = {
  name: "",
  description: "",
  icon: "Wrench",
  sortOrder: 0,
  isActive: true,
};

export default function Categories() {
  const { refreshSettings } = useSettings();
  const { success, error } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [saving, setSaving] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadCategories = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/categories?includeInactive=true")
      .then((res) => {
        if (active) setCategories(res.categories || []);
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
  }, [error, refreshTick]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CATEGORY);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name,
      description: cat.description || "",
      icon: cat.icon || "Wrench",
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/api/categories/${editingId}`, form);
        success("Category updated.");
      } else {
        await api.post("/api/categories", form);
        success("Category created.");
      }
      setModalOpen(false);
      await loadCategories();
      refreshSettings();
    } catch (err) {
      error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    try {
      await api.del(`/api/categories/${cat._id}`);
      success(`Deleted "${cat.name}".`);
      await loadCategories();
      refreshSettings();
    } catch (err) {
      error(err.message);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <span className="eyebrow">Catalogue Structure</span>
          <h1>Categories</h1>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={16} /> Add Category
        </Button>
      </div>

      <div className="admin-card">
        {loading ? (
          <Skeleton height={220} />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Products</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 6,
                            background: "var(--color-yellow-soft)",
                            color: "var(--color-yellow-ink)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <CategoryIcon name={cat.icon} size={18} />
                        </span>
                        <div>
                          <strong>{cat.name}</strong>
                          <small style={{ display: "block", color: "var(--color-steel-500)" }}>
                            {cat.description}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{cat.productCount ?? 0}</td>
                    <td>{cat.sortOrder ?? 0}</td>
                    <td>
                      <Badge variant={cat.isActive ? "success" : "neutral"}>
                        {cat.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Button variant="outline" size="sm" onClick={() => openEdit(cat)}>
                          <Edit size={13} /> Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(cat)}>
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Category" : "Add Category"}
      >
        <form onSubmit={handleSave} style={{ display: "grid", gap: 14 }}>
          <Input
            label="Category Name *"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Description"
            as="textarea"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input
              label="Icon"
              as="select"
              value={form.icon}
              onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            >
              {ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </Input>
            <Input
              label="Sort Order"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
            />
          </div>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Visible in Storefront
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving..." : "Save Category"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
