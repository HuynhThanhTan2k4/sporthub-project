import { ChevronLeft, ChevronRight } from "lucide-react";

// Tạo danh sách số trang gọn gàng (vd: [1, 2, 3, "...", 10])
function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);

  return pages;
}

// ===== COMPONENT PHÂN TRANG DÙNG CHUNG =====
export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  ariaLabel = "Phân trang",
  className = "mt-auto pt-8 flex justify-center",
}) {
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  return (
    <div className={className}>
      <nav
        aria-label={ariaLabel}
        className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface/95 p-1 shadow-[0_2px_10px_rgba(24,56,45,0.05)]"
      >
        <button
          type="button"
          aria-label="Trang trước"
          disabled={safePage === 1}
          onClick={() => onPageChange?.(safePage - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-heading transition-colors hover:bg-surface-muted disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft size={15} />
        </button>

        {pageNumbers.map((item, idx) =>
          item === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 font-body text-xs text-ink-muted select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === safePage ? "page" : undefined}
              onClick={() => onPageChange?.(item)}
              className={`flex h-8 min-w-8 items-center justify-center rounded-full border px-2.5 font-body text-xs transition-all cursor-pointer ${
                item === safePage
                  ? "border-accent/45 bg-surface-muted font-bold text-heading"
                  : "border-transparent font-semibold text-ink-muted hover:bg-surface-muted/60 hover:text-heading"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Trang sau"
          disabled={safePage === totalPages}
          onClick={() => onPageChange?.(safePage + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-heading transition-colors hover:bg-surface-muted disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronRight size={15} />
        </button>
      </nav>
    </div>
  );
}
