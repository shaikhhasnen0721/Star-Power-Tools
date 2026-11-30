import Button from "../ui/Button";
import Input from "../ui/Input";

export default function FilterSidebar({
  categories = [],
  brands = [],
  filters,
  onChange,
  onReset,
}) {
  return (
    <aside className="filter-panel" aria-label="Product filters">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontSize: 20, textTransform: "uppercase" }}>Filters</h3>
        <button
          type="button"
          onClick={onReset}
          style={{
            border: "none",
            background: "transparent",
            fontSize: 12,
            fontWeight: 700,
            color: "var(--color-yellow-ink)",
          }}
        >
          Reset All
        </button>
      </div>

      <div>
        <h4 className="filter-group__title">Category</h4>
        <div className="filter-list">
          <button
            type="button"
            className={`filter-chip-btn ${!filters.category ? "filter-chip-btn--active" : ""}`}
            onClick={() => onChange({ category: "" })}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const isSelected =
              filters.category.toLowerCase() === cat.name.toLowerCase() ||
              filters.category.toLowerCase() === (cat.slug || "").toLowerCase();
            return (
              <button
                key={cat._id || cat.name}
                type="button"
                className={`filter-chip-btn ${isSelected ? "filter-chip-btn--active" : ""}`}
                onClick={() => onChange({ category: cat.slug || cat.name })}
              >
                <span>{cat.name}</span>
                {typeof cat.productCount === "number" && (
                  <small style={{ opacity: 0.75 }}>{cat.productCount}</small>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="filter-group__title">Brand</h4>
        <div className="filter-list">
          <button
            type="button"
            className={`filter-chip-btn ${!filters.brand ? "filter-chip-btn--active" : ""}`}
            onClick={() => onChange({ brand: "" })}
          >
            All Brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              type="button"
              className={`filter-chip-btn ${
                filters.brand.toLowerCase() === brand.toLowerCase()
                  ? "filter-chip-btn--active"
                  : ""
              }`}
              onClick={() => onChange({ brand })}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="filter-group__title">Price Range (₹)</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <Input
            type="number"
            min="0"
            placeholder="Min"
            aria-label="Minimum price"
            value={filters.minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            placeholder="Max"
            aria-label="Maximum price"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
          />
        </div>
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(e) => onChange({ inStock: e.target.checked })}
          style={{ width: 16, height: 16, accentColor: "var(--color-yellow)" }}
        />
        In Stock / Ready to Buy Only
      </label>

      <Button variant="outline" size="sm" fullWidth onClick={onReset}>
        Clear Filters
      </Button>
    </aside>
  );
}
