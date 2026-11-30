import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, onPageChange }) {
  if (!pages || pages <= 1) return null;

  const pageNumbers = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i++) {
    pageNumbers.push(i);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {start > 1 && (
        <>
          <button type="button" className="pagination__btn" onClick={() => onPageChange(1)}>
            1
          </button>
          {start > 2 && <span style={{ paddingInline: 4 }}>…</span>}
        </>
      )}

      {pageNumbers.map((num) => (
        <button
          key={num}
          type="button"
          className={`pagination__btn ${num === page ? "pagination__btn--active" : ""}`}
          onClick={() => onPageChange(num)}
          aria-current={num === page ? "page" : undefined}
        >
          {num}
        </button>
      ))}

      {end < pages && (
        <>
          {end < pages - 1 && <span style={{ paddingInline: 4 }}>…</span>}
          <button type="button" className="pagination__btn" onClick={() => onPageChange(pages)}>
            {pages}
          </button>
        </>
      )}

      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
