import { useMemo, useState } from "react";
import { SlidersHorizontal, ChevronDown, RotateCcw, Check, Search, X } from "lucide-react";
import { FIELD_TYPE_OPTIONS } from "../../../constants/field-options";
import { useFieldWards } from "../../../hooks/use-field-wards";
import { filterWardOptions } from "../../../utils/text-utils";

// ===== 1. Ô CHECKBOX DÙNG CHUNG CHO BỘ LỌC =====
function FilterCheckboxOption({ label, checked, onChange, count }) {
  return (
    <label className="relative flex items-center justify-between gap-2 font-body text-sm text-ink cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            checked
              ? "border-emerald bg-emerald text-white"
              : "border-border-subtle bg-surface"
          }`}
        >
          {checked && <Check size={12} strokeWidth={3} />}
        </span>
        <span
          className={`truncate ${checked ? "font-semibold text-heading" : ""}`}
          title={label}
        >
          {label}
        </span>
      </span>
      {count !== undefined && (
        <span className="shrink-0 rounded-md bg-surface-muted px-2 py-0.5 font-body text-xs font-medium text-ink-muted">
          {count}
        </span>
      )}
    </label>
  );
}

// ===== 2. KHỐI NỘI DUNG BỘ LỌC DÙNG CHUNG MOBILE & DESKTOP =====
function FilterContent({
  selectedFieldTypes = [],
  selectedWards = [],
  wardOptions = [],
  isLoadingWards = false,
  wardsError = "",
  wardKeyword,
  onChangeWardKeyword,
  onToggleFieldType,
  onToggleWard,
}) {
  const filteredWards = useMemo(
    () => filterWardOptions(wardOptions, wardKeyword),
    [wardOptions, wardKeyword]
  );

  return (
    <div className="divide-y divide-border-subtle">
      {/* Nhóm 1: Loại sân bóng */}
      <div className="py-4 first:pt-0">
        <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-heading">
          Loại sân bóng
        </h3>
        <div className="mt-3 space-y-2.5">
          {FIELD_TYPE_OPTIONS.map((item) => (
            <FilterCheckboxOption
              key={item.value}
              label={item.label}
              checked={selectedFieldTypes.includes(item.value)}
              onChange={() => onToggleFieldType(item.value)}
            />
          ))}
        </div>
      </div>

      {/* Nhóm 2: Phường / Khu vực (Tìm theo phường hoặc quận cũ, cuộn cố định) */}
      <div className="pt-4">
        <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-heading">
          Phường / Khu vực
        </h3>

        <div className="relative mt-2.5">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="text"
            value={wardKeyword}
            onChange={(e) => onChangeWardKeyword(e.target.value)}
            placeholder="Tìm phường hoặc quận cũ..."
            aria-label="Tìm nhanh phường hoặc quận cũ"
            className="h-9 w-full rounded-xl border border-border-subtle bg-surface pl-8 pr-8 font-body text-xs text-ink placeholder:text-ink-muted outline-none transition-colors focus:border-accent"
          />
          {wardKeyword && (
            <button
              type="button"
              aria-label="Xóa từ khóa lọc phường"
              onClick={() => onChangeWardKeyword("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-muted hover:bg-surface-muted hover:text-heading cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {isLoadingWards ? (
          <p role="status" className="mt-3 font-body text-xs text-ink-muted">
            Đang tải danh sách phường...
          </p>
        ) : wardsError ? (
          <p role="alert" className="mt-3 font-body text-xs text-red-600">
            {wardsError}
          </p>
        ) : wardOptions.length === 0 ? (
          <p className="mt-3 font-body text-xs text-ink-muted">
            Chưa có phường/xã có sân bóng để hiển thị.
          </p>
        ) : filteredWards.length === 0 ? (
          <p className="mt-3 font-body text-xs text-ink-muted">
            Không tìm thấy phường hoặc quận cũ phù hợp.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 max-h-72 overflow-y-auto pr-1.5 [scrollbar-width:thin] [scrollbar-color:var(--color-soft-green)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-soft-green/70 hover:[&::-webkit-scrollbar-thumb]:bg-emerald/70">
            {filteredWards.map((item) => (
              <FilterCheckboxOption
                key={item.ward}
                label={item.ward}
                count={item.fieldCount}
                checked={selectedWards.includes(item.ward)}
                onChange={() => onToggleWard(item.ward)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ===== 3. COMPONENT BỘ LỌC DÙNG CHUNG MOBILE & DESKTOP =====
export default function SearchFilters({
  activeFilters = {},
  onToggleFieldType,
  onToggleWard,
  onResetFilters,
}) {
  const [wardKeyword, setWardKeyword] = useState("");
  const {
    wardOptions,
    isLoading: isLoadingWards,
    error: wardsError,
  } = useFieldWards();

  const selectedFieldTypes = activeFilters.fieldTypes || [];
  const selectedWards = activeFilters.wards || [];
  const activeFilterCount =
    selectedFieldTypes.length +
    selectedWards.length +
    (activeFilters.fieldName ? 1 : 0);

  const handleReset = () => {
    setWardKeyword("");
    onResetFilters?.();
  };

  const filterContentProps = {
    selectedFieldTypes,
    selectedWards,
    wardOptions,
    isLoadingWards,
    wardsError,
    wardKeyword,
    onChangeWardKeyword: setWardKeyword,
    onToggleFieldType,
    onToggleWard,
  };

  return (
    <>
      <details className="group lg:hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)] overflow-hidden">
        <summary className="flex list-none items-center justify-between px-4 py-3.5 cursor-pointer select-none">
          <div className="flex items-center gap-2 text-heading">
            <SlidersHorizontal size={17} className="text-accent" />
            <span className="font-heading text-lg font-bold uppercase tracking-wide">
              Bộ lọc tìm kiếm
            </span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-emerald px-2 py-0.5 font-body text-xs font-bold text-white">
                {activeFilterCount} đang chọn
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 font-body text-xs font-semibold text-accent">
            <span className="group-open:hidden">Mở bộ lọc</span>
            <span className="hidden group-open:inline">Thu gọn</span>
            <ChevronDown
              size={16}
              className="transition-transform duration-200 group-open:rotate-180"
            />
          </div>
        </summary>

        <div className="border-t border-border-subtle px-4 pb-5 pt-4">
          <FilterContent {...filterContentProps} />
          {activeFilterCount > 0 && (
            <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 font-body text-xs font-semibold text-ink-muted hover:text-heading cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Đặt lại mặc định</span>
              </button>
            </div>
          )}
        </div>
      </details>

      <aside
        aria-label="Bộ lọc tìm kiếm sân"
        className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-border-subtle bg-surface p-6 shadow-[0_2px_8px_rgba(24,56,45,0.04)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2 text-heading">
            <SlidersHorizontal size={18} className="text-accent" />
            <h2 className="font-heading text-xl font-bold uppercase tracking-wide">
              Bộ lọc tìm kiếm
            </h2>
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-body text-xs font-semibold text-accent hover:text-heading cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Đặt lại</span>
            </button>
          )}
        </div>

        <FilterContent {...filterContentProps} />
      </aside>
    </>
  );
}