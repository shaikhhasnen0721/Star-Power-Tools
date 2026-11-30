import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "../../api/client";
import { useSettings } from "../../context/contexts";
import FilterSidebar from "../../components/product/FilterSidebar";
import ProductGrid from "../../components/product/ProductGrid";
import Pagination from "../../components/ui/Pagination";
import Button from "../../components/ui/Button";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useSettings();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      brand: searchParams.get("brand") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      inStock: searchParams.get("inStock") === "true",
      sort: searchParams.get("sort") || "newest",
      page: Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1),
    }),
    [searchParams]
  );

  const [searchDraft, setSearchDraft] = useState(null);
  const searchInput = searchDraft ?? filters.search;

  const updateFilters = (patch, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    const merged = { ...filters, ...patch };
    if (resetPage && patch.page === undefined) {
      merged.page = 1;
    }

    Object.entries(merged).forEach(([key, val]) => {
      if (val === "" || val === false || val === null || val === undefined || (key === "page" && val === 1) || (key === "sort" && val === "newest")) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });

    if (patch.search !== undefined) {
      setSearchDraft(null);
    }
    setSearchParams(next);
  };

  const resetAll = () => {
    setSearchDraft(null);
    setSearchParams({});
  };

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (filters.search) qs.set("search", filters.search);
    if (filters.category) qs.set("category", filters.category);
    if (filters.brand) qs.set("brand", filters.brand);
    if (filters.minPrice) qs.set("minPrice", filters.minPrice);
    if (filters.maxPrice) qs.set("maxPrice", filters.maxPrice);
    if (filters.inStock) qs.set("inStock", "true");
    if (filters.sort) qs.set("sort", filters.sort);
    qs.set("page", String(filters.page));
    qs.set("limit", "12");

    api
      .get(`/api/products?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.products || []);
        setBrands(res.brands || []);
        setTotal(res.total || 0);
        setPages(res.pages || 1);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  const activeChips = [
    filters.search && { key: "search", label: `Search: "${filters.search}"` },
    filters.category && { key: "category", label: `Category: ${filters.category}` },
    filters.brand && { key: "brand", label: `Brand: ${filters.brand}` },
    filters.minPrice && { key: "minPrice", label: `Min ₹${filters.minPrice}` },
    filters.maxPrice && { key: "maxPrice", label: `Max ₹${filters.maxPrice}` },
    filters.inStock && { key: "inStock", label: "In Stock Only" },
  ].filter(Boolean);

  return (
    <section className="section-pad">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 24 }}>
          <div>
            <span className="eyebrow">Full Catalogue</span>
            <h1>
              Shop Power Tools &amp; Blades<span>.</span>
            </h1>
          </div>
          <p style={{ fontSize: 14, color: "var(--color-steel-500)" }}>
            {loading ? "Loading catalogue..." : `${total} product(s) found`}
          </p>
        </div>

        <div className="shop-layout">
          <div className="shop-sidebar-desktop">
            <FilterSidebar
              categories={categories}
              brands={brands}
              filters={filters}
              onChange={(patch) => updateFilters(patch)}
              onReset={resetAll}
            />
          </div>

          <div>
            <div className="shop-toolbar">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateFilters({ search: searchInput.trim() });
                }}
                style={{ display: "flex", gap: 8, flex: "1 1 240px" }}
              >
                <div style={{ position: "relative", flex: 1 }}>
                  <Search
                    size={16}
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
                    style={{ paddingLeft: 34 }}
                    placeholder="Search tools, models, brands..."
                    value={searchInput}
                    onChange={(e) => setSearchDraft(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="dark" size="sm">
                  Search
                </Button>
              </form>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Button
                  variant="outline"
                  size="sm"
                  className="shop-filter-mobile-btn"
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <SlidersHorizontal size={15} /> Filters
                </Button>

                <select
                  aria-label="Sort products"
                  className="field__control"
                  style={{ width: "auto" }}
                  value={filters.sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div className="active-chips">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className="filter-tag-chip"
                    onClick={() =>
                      updateFilters({ [chip.key]: chip.key === "inStock" ? false : "" })
                    }
                  >
                    {chip.label} <X size={13} />
                  </button>
                ))}
              </div>
            )}

            {error ? (
              <div className="empty-state">
                <h3>Unable To Load Products</h3>
                <p>{error}</p>
                <Button variant="primary" onClick={() => updateFilters({})}>
                  Retry
                </Button>
              </div>
            ) : (
              <ProductGrid
                products={products}
                loading={loading}
                columns={3}
                onResetFilters={resetAll}
              />
            )}

            <Pagination
              page={filters.page}
              pages={pages}
              onPageChange={(nextPage) => updateFilters({ page: nextPage }, false)}
            />
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <div
        className={`drawer-overlay ${mobileFiltersOpen ? "drawer-overlay--open" : ""}`}
        onClick={() => setMobileFiltersOpen(false)}
      />
      <aside
        className={`drawer-panel drawer-panel--right ${mobileFiltersOpen ? "drawer-panel--open" : ""}`}
        aria-label="Mobile product filters"
      >
        <div className="drawer-header">
          <h2>Filters</h2>
          <button
            type="button"
            className="modal-close"
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Close filters"
          >
            <X size={18} />
          </button>
        </div>
        <div className="drawer-body">
          <FilterSidebar
            categories={categories}
            brands={brands}
            filters={filters}
            onChange={(patch) => {
              updateFilters(patch);
              setMobileFiltersOpen(false);
            }}
            onReset={() => {
              resetAll();
              setMobileFiltersOpen(false);
            }}
          />
        </div>
      </aside>
    </section>
  );
}
