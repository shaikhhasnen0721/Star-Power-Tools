import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Save, Trash2, Upload } from "lucide-react";
import { api, resolveAssetUrl } from "../../api/client";
import { useSettings, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";

export default function ProductForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { categories } = useSettings();
  const { success, error } = useToast();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "Drilling Machines",
    brand: "",
    description: "",
    price: "",
    mrp: "",
    priceLabel: "Request Price",
    images: [],
    specs: [],
    stock: 0,
    lowStockThreshold: 5,
    featured: false,
    isActive: true,
  });

  useEffect(() => {
    if (!isEditing) return undefined;
    let active = true;
    api
      .get(`/api/products/${id}?includeInactive=true`)
      .then((res) => {
        if (!active) return;
        const p = res.product;
        const gallery = p.images?.length ? p.images : p.image ? [p.image] : [];
        setForm({
          name: p.name || "",
          sku: p.sku || "",
          category: p.category || "Drilling Machines",
          brand: p.brand || "",
          description: p.description || "",
          price: p.price ?? "",
          mrp: p.mrp ?? "",
          priceLabel: p.priceLabel || "Request Price",
          images: gallery,
          specs: p.specs || [],
          stock: p.stock ?? 0,
          lowStockThreshold: p.lowStockThreshold ?? 5,
          featured: Boolean(p.featured),
          isActive: p.isActive !== false,
        });
      })
      .catch((err) => error(err.message || "Unable to load product."))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [error, id, isEditing]);

  const handleField = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    setImageUrlInput("");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const res = await api.upload("/api/upload", file);
      setForm((prev) => ({ ...prev, images: [...prev.images, res.url] }));
      success("Image uploaded.");
    } catch (err) {
      error(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const addSpecRow = () => {
    setForm((prev) => ({
      ...prev,
      specs: [...prev.specs, { key: "", value: "" }],
    }));
  };

  const updateSpecRow = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }));
  };

  const removeSpecRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        ...form,
        price: form.price === "" ? null : Number(form.price),
        mrp: form.mrp === "" ? null : Number(form.mrp),
        stock: Number(form.stock) || 0,
        lowStockThreshold: Number(form.lowStockThreshold) || 5,
        image: form.images[0] || "",
      };

      if (isEditing) {
        await api.put(`/api/products/${id}`, payload);
        success("Product updated successfully.");
      } else {
        await api.post("/api/products", payload);
        success("Product created successfully.");
      }
      navigate("/admin/products");
    } catch (err) {
      error(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Skeleton height={420} />;
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <Link
            to="/admin/products"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}
          >
            <ArrowLeft size={14} /> Back to Products
          </Link>
          <h1 style={{ marginTop: 6 }}>{isEditing ? "Edit Product" : "Add New Product"}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="admin-card" style={{ display: "grid", gap: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          <Input
            label="Product Name *"
            name="name"
            value={form.name}
            onChange={handleField}
            required
          />
          <Input
            label="Category *"
            name="category"
            as="select"
            value={form.category}
            onChange={handleField}
            required
          >
            {categories.map((c) => (
              <option key={c._id || c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Input>
          <Input label="Brand" name="brand" value={form.brand} onChange={handleField} />
          <Input label="SKU" name="sku" value={form.sku} onChange={handleField} placeholder="e.g. HID-355B" />
          <Input
            label="Selling Price (₹)"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleField}
            hint="Leave empty for Request Price"
          />
          <Input
            label="MRP / Strike-through Price (₹)"
            name="mrp"
            type="number"
            min="0"
            step="0.01"
            value={form.mrp}
            onChange={handleField}
          />
          <Input
            label="Stock Quantity *"
            name="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={handleField}
            required
          />
          <Input
            label="Low Stock Alert Threshold"
            name="lowStockThreshold"
            type="number"
            min="0"
            value={form.lowStockThreshold}
            onChange={handleField}
          />
        </div>

        <Input
          label="Description"
          name="description"
          as="textarea"
          rows={3}
          value={form.description}
          onChange={handleField}
        />

        {/* Multi-image manager */}
        <div>
          <span className="field__label" style={{ display: "block", marginBottom: 8 }}>
            Product Images
          </span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <input
              type="url"
              className="field__control"
              style={{ flex: "1 1 240px" }}
              placeholder="Paste image URL (https://...)"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
            />
            <Button type="button" variant="outline" onClick={addImageUrl}>
              <Plus size={15} /> Add URL
            </Button>
            <label className="btn btn--dark" style={{ cursor: "pointer" }}>
              <Upload size={15} /> {uploading ? "Uploading..." : "Upload File"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                hidden
              />
            </label>
          </div>

          {form.images.length > 0 && (
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {form.images.map((url, idx) => (
                <div
                  key={url + idx}
                  style={{
                    position: "relative",
                    width: 96,
                    height: 96,
                    borderRadius: 6,
                    border: "1px solid var(--color-border)",
                    padding: 4,
                    background: "#fff",
                  }}
                >
                  <img
                    src={resolveAssetUrl(url)}
                    alt={`Product preview ${idx + 1}`}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    aria-label="Remove image"
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      border: "none",
                      background: "var(--color-danger)",
                      color: "#fff",
                      fontSize: 12,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Specifications editor */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span className="field__label">Technical Specifications</span>
            <Button type="button" variant="outline" size="sm" onClick={addSpecRow}>
              <Plus size={14} /> Add Spec
            </Button>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {form.specs.map((row, idx) => (
              <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8 }}>
                <input
                  className="field__control"
                  placeholder="Spec name (e.g. Power)"
                  value={row.key}
                  onChange={(e) => updateSpecRow(idx, "key", e.target.value)}
                />
                <input
                  className="field__control"
                  placeholder="Value (e.g. 1200W)"
                  value={row.value}
                  onChange={(e) => updateSpecRow(idx, "value", e.target.value)}
                />
                <Button type="button" variant="danger" size="sm" onClick={() => removeSpecRow(idx)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600 }}>
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleField}
            />
            Featured Product
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600 }}>
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleField}
            />
            Visible in Customer Storefront
          </label>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Link to="/admin/products" className="btn btn--outline">
            Cancel
          </Link>
          <Button type="submit" variant="primary" disabled={saving}>
            <Save size={16} /> {saving ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
          </Button>
        </div>
      </form>
    </div>
  );
}
