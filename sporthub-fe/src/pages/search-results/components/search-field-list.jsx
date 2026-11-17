import { ArrowUpDown, X } from "lucide-react";
import { FIELD_TYPE_OPTIONS } from "../../../constants/field-options";
import FieldCard from "../../../components/field-card";

const FIELD_TYPE_LABELS = Object.fromEntries(
  FIELD_TYPE_OPTIONS.map((item) => [item.value, item.label])
);

export default function SearchFieldList({
  fields,
  isLoading,
  error,
  activeFilters = {},
  onRemoveFilter,
}) {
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
    <div className="lg:col-span-9">
      {/* Thanh tiêu đề kết quả & Chip tiêu chí lọc thật */}
      <div className="flex flex-col gap-3 rounded-2xl border border-light-green bg-page px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_2px_8px_rgba(24,56,45,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-body text-sm text-ink-muted">
            Tìm thấy{" "}
            <span className="font-heading text-lg font-bold text-forest">
              {fields.length} cụm sân
            </span>{" "}
            phù hợp{filterChips.length > 0 ? ":" : ""}
          </p>

          {filterChips.map((chip) => (
            <button
              key={`${chip.type}-${chip.value}`}
              type="button"
              onClick={() => onRemoveFilter && onRemoveFilter(chip.type, chip.value)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-light-green bg-pale-green px-2.5 py-1 font-body text-xs font-semibold text-forest hover:border-emerald cursor-pointer"
            >
              <span>{chip.label}</span>
              <X size={12} className="text-ink-muted" />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 border-t border-light-green/60 pt-2.5 sm:border-0 sm:pt-0">
          <span className="inline-flex items-center gap-1.5 font-body text-xs text-ink-muted">
            <ArrowUpDown size={14} className="text-emerald shrink-0" />
            <span>Sắp xếp:</span>
          </span>
          <span className="rounded-xl border border-light-green bg-white px-3 py-1.5 font-body text-xs font-bold text-forest">
            Đánh giá cao nhất
          </span>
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

      {/* Trạng thái không có sân phù hợp */}
      {!isLoading && !error && fields.length === 0 && (
        <div className="mt-6 rounded-2xl border border-light-green bg-white p-8 text-center font-body text-sm text-ink-muted">
          Không tìm thấy cụm sân nào phù hợp với điều kiện hiện tại. Bạn thử xóa bớt bộ lọc hoặc tìm từ khóa khác nhé.
        </div>
      )}

      {/* Lưới hiển thị các thẻ sân bóng thật từ DB */}
      {!isLoading && !error && fields.length > 0 && (
        <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2">
          {fields.map((field) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
      )}
    </div>
  );
}