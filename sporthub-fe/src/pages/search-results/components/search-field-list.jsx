import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpDown, Check, ChevronDown } from "lucide-react";
import {
  FIELD_TYPE_OPTIONS,
  FIELDS_PER_PAGE,
  SORT_OPTIONS,
} from "../../../constants/field-options";
import { useClickOutside } from "../../../hooks/use-click-outside";
import Pagination from "../../../components/ui/pagination";
import FieldCard, { FieldCardSkeleton } from "../../../components/field-card";

const FIELD_TYPE_LABELS = Object.fromEntries(
  FIELD_TYPE_OPTIONS.map((item) => [item.value, item.label])
);

export default function SearchFieldList({
  fields,
  isLoading,
  error,
  activeFilters = {},
  currentPage = 1,
  sortBy = "",
  onSortChange,
  onPageChange,
  onRemoveFilter,
}) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef(null);
  const navigate = useNavigate();

  useClickOutside(sortRef, () => setIsSortOpen(false), isSortOpen);

  // Sắp xếp phía FE theo 2 tiêu chí thật (mặc định "" giữ nguyên thứ tự từ Backend)
  const sortedFields = useMemo(() => {
    if (sortBy === "reviews") {
      return [...fields].sort(
        (a, b) => (b.reviewsCount - a.reviewsCount) || (b.rating - a.rating)
      );
    }
    if (sortBy === "rating") {
      return [...fields].sort(
        (a, b) => (b.rating - a.rating) || (b.reviewsCount - a.reviewsCount)
      );
    }
    return fields;
  }, [fields, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedFields.length / FIELDS_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * FIELDS_PER_PAGE;
  const paginatedFields = sortedFields.slice(startIndex, startIndex + FIELDS_PER_PAGE);

  const selectedSortOption = SORT_OPTIONS.find((item) => item.value === sortBy);

  const filterChips = [
    ...(activeFilters.fieldName
      ? [{ type: "q", value: activeFilters.fieldName, label: `Từ khóa: "${activeFilters.fieldName}"` }]
      : []),
    ...(activeFilters.wards || []).map((ward) => ({
      type: "ward",
      value: ward,
      label: ward,
    })),
    ...(activeFilters.fieldTypes || []).map((type) => ({
      type: "type",
      value: type,
      label: FIELD_TYPE_LABELS[type] || type,
    })),
  ];

  return (
    <div className="lg:col-span-9 flex flex-col lg:min-h-[580px]">
      {/* Thanh tiêu đề kết quả & Chip tiêu chí lọc + Sắp xếp */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_2px_8px_rgba(24,56,45,0.04)] sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:min-h-[30px]">
          <p className="font-body text-sm text-ink-muted">
            {isLoading ? (
              <span className="font-semibold text-accent">
                Đang tải...
              </span>
            ) : error ? (
              <span className="text-ink-muted">
                Chưa tải được kết quả tìm kiếm
              </span>
            ) : (
              <>
                Tìm thấy{" "}
                <span className="font-semibold text-accent">
                  {sortedFields.length} sân
                </span>{" "}
                phù hợp{filterChips.length > 0 ? ":" : ""}
              </>
            )}
          </p>

          {filterChips.map((chip) => (
            <button
              key={`${chip.type}-${chip.value}`}
              type="button"
              title="Bấm để bỏ lọc"
              onClick={() => onRemoveFilter && onRemoveFilter(chip.type, chip.value)}
              className="inline-flex items-center rounded-lg border border-border-subtle bg-surface-muted px-2.5 py-1 font-body text-xs font-semibold text-heading hover:border-rose-400 hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div
          ref={sortRef}
          className="relative shrink-0 border-t border-border-subtle pt-2.5 sm:border-0 sm:pt-0 whitespace-nowrap"
        >
          <button
            type="button"
            aria-expanded={isSortOpen}
            onClick={() => setIsSortOpen((prev) => !prev)}
            className={`inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-2 rounded-xl border px-3 py-1.5 font-body text-xs transition-colors cursor-pointer ${
              selectedSortOption
                ? "font-semibold text-heading"
                : "font-medium text-ink-muted"
            } ${
              isSortOpen
                ? "border-accent bg-surface ring-2 ring-accent/20"
                : "border-border-subtle bg-surface hover:border-accent"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <ArrowUpDown size={14} className="text-accent shrink-0" />
              <span>{selectedSortOption ? selectedSortOption.label : "Sắp xếp"}</span>
            </span>
            <ChevronDown
              size={14}
              className={`text-ink-muted transition-transform duration-150 ${
                isSortOpen ? "rotate-180 text-accent" : ""
              }`}
            />
          </button>

          {isSortOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-30 min-w-[170px] rounded-xl border border-border-subtle bg-surface-elevated p-1.5 shadow-xl">
              {SORT_OPTIONS.map((option) => {
                const isSelected = option.value === sortBy;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onSortChange?.(isSelected ? "" : option.value);
                      setIsSortOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left font-body text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-emerald text-white font-semibold"
                        : "text-ink hover:bg-surface-muted hover:text-heading font-medium"
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && <Check size={13} strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Trạng thái đang tải  */}
      {isLoading && (
        <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <FieldCardSkeleton key={idx} />
          ))}
        </div>
      )}

      {/* Trạng thái lỗi */}
      {!isLoading && error && (
        <div className="mt-6 rounded-2xl border border-rose-500/25 bg-surface p-6 text-center font-body text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Trạng thái không có sân phù hợp */}
      {!isLoading && !error && sortedFields.length === 0 && (
        <div className="mt-6 rounded-2xl border border-border-subtle bg-surface p-8 text-center font-body text-sm text-ink-muted">
          Không tìm thấy cụm sân nào phù hợp với điều kiện hiện tại. Bạn thử xóa bớt bộ lọc hoặc tìm từ khóa khác nhé.
        </div>
      )}

      {/* Lưới hiển thị các thẻ sân bóng + phân trang mềm mại */}
      {!isLoading && !error && sortedFields.length > 0 && (
        <>
          <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2">
            {paginatedFields.map((field) => (
              <FieldCard
                key={field.id}
                field={field}
                onBooking={(selectedField) => {
                  const query = activeFilters.playDate
                    ? `?date=${encodeURIComponent(activeFilters.playDate)}`
                    : "";
                  navigate(`/fields/${selectedField.id}${query}`, {
                    state: { field: selectedField },
                  });
                }}
              />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            ariaLabel="Phân trang danh sách sân"
          />
        </>
      )}
    </div>
  );
}