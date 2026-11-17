import { useMemo, useRef, useState } from "react";
import { ArrowUpDown, Check, ChevronDown } from "lucide-react";
import {
  FIELD_TYPE_OPTIONS,
  FIELDS_PER_PAGE,
  SORT_OPTIONS,
} from "../../../constants/field-options";
import { useClickOutside } from "../../../hooks/use-click-outside";
import Pagination from "../../../components/ui/pagination";
import FieldCard from "../../../components/field-card";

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

  const hasKeywordConflict =
    Boolean(activeFilters.fieldName) &&
    ((activeFilters.wards?.length || 0) > 0 ||
      (activeFilters.fieldTypes?.length || 0) > 0);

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
      <div className="flex flex-col gap-3 rounded-2xl border border-light-green bg-page px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_2px_8px_rgba(24,56,45,0.04)] sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:min-h-[30px]">
          <p className="font-body text-sm text-ink-muted">
            Tìm thấy{" "}
            <span className="font-semibold text-emerald">
              {sortedFields.length} sân
            </span>{" "}
            phù hợp{filterChips.length > 0 ? ":" : ""}
          </p>

          {filterChips.map((chip) => (
            <button
              key={`${chip.type}-${chip.value}`}
              type="button"
              title="Bấm để bỏ lọc"
              onClick={() => onRemoveFilter && onRemoveFilter(chip.type, chip.value)}
              className="inline-flex items-center rounded-lg border border-light-green bg-pale-green px-2.5 py-1 font-body text-xs font-semibold text-forest hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div
          ref={sortRef}
          className="relative shrink-0 border-t border-light-green/60 pt-2.5 sm:border-0 sm:pt-0 whitespace-nowrap"
        >
          <button
            type="button"
            aria-expanded={isSortOpen}
            onClick={() => setIsSortOpen((prev) => !prev)}
            className={`inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-2 rounded-xl border px-3 py-1.5 font-body text-xs transition-colors cursor-pointer ${
              selectedSortOption
                ? "font-semibold text-forest"
                : "font-medium text-ink-muted"
            } ${
              isSortOpen
                ? "border-emerald bg-white ring-2 ring-emerald/15"
                : "border-light-green bg-white hover:border-emerald"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <ArrowUpDown size={14} className="text-emerald shrink-0" />
              <span>{selectedSortOption ? selectedSortOption.label : "Sắp xếp"}</span>
            </span>
            <ChevronDown
              size={14}
              className={`text-ink-muted transition-transform duration-150 ${
                isSortOpen ? "rotate-180 text-emerald" : ""
              }`}
            />
          </button>

          {isSortOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-30 min-w-[170px] rounded-xl border border-light-green bg-white p-1.5 shadow-xl">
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
                        : "text-ink hover:bg-pale-green hover:text-forest font-medium"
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

      {/* Trạng thái đang tải */}
      {isLoading && (
        <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-72 rounded-2xl border border-light-green bg-page/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Trạng thái lỗi */}
      {!isLoading && error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-white p-6 text-center font-body text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Trạng thái không có sân phù hợp (có hỗ trợ bỏ nhanh từ khóa nếu lọc chéo) */}
      {!isLoading && !error && sortedFields.length === 0 && (
        <div className="mt-6 rounded-2xl border border-light-green bg-white p-8 text-center font-body text-sm text-ink-muted">
          <p>
            Không tìm thấy cụm sân nào phù hợp với điều kiện hiện tại.
            {hasKeywordConflict
              ? ` Hiện kết quả đang kết hợp đồng thời từ khóa "${activeFilters.fieldName}" với các bộ lọc đã chọn.`
              : " Bạn thử xóa bớt bộ lọc hoặc tìm từ khóa khác nhé."}
          </p>

          {hasKeywordConflict && onRemoveFilter && (
            <button
              type="button"
              onClick={() => onRemoveFilter("q", activeFilters.fieldName)}
              className="mt-4 inline-flex items-center rounded-xl border border-emerald bg-pale-green px-4 py-2 font-body text-xs font-semibold text-forest hover:bg-emerald hover:text-white transition-colors cursor-pointer"
            >
              Xóa từ khóa "{activeFilters.fieldName}" để xem theo bộ lọc
            </button>
          )}
        </div>
      )}

      {/* Lưới hiển thị các thẻ sân bóng + phân trang mềm mại */}
      {!isLoading && !error && sortedFields.length > 0 && (
        <>
          <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2">
            {paginatedFields.map((field) => (
              <FieldCard key={field.id} field={field} />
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