import ProductCard from "./ProductCard";
import Skeleton from "../ui/Skeleton";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";

export default function ProductGrid({
  products = [],
  loading = false,
  columns = 3,
  onResetFilters,
}) {
  const gridClass = columns === 4 ? "product-grid product-grid--4col" : "product-grid";

  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: columns === 4 ? 8 : 6 }).map((_, idx) => (
          <div
            key={idx}
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 8,
              padding: 16,
              display: "grid",
              gap: 12,
            }}
          >
            <Skeleton height={180} />
            <Skeleton height={14} width="60%" />
            <Skeleton height={20} width="90%" />
            <Skeleton height={26} width="45%" />
            <Skeleton height={36} />
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        title="No Matching Tools Found"
        description="No products matched your current search or filters. Reset filters to view the full catalogue."
        action={
          onResetFilters && (
            <Button variant="primary" onClick={onResetFilters}>
              Show All Products
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard key={product._id || product.id} product={product} />
      ))}
    </div>
  );
}
