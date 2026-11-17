import { SlidersHorizontal, ChevronDown, RotateCcw, Check } from "lucide-react";

// ===== 1. DỮ LIỆU TĨNH GIAO DIỆN MẪU CHO 3 NHÓM BỘ LỌC =====
const FIELD_TYPE_FILTERS = [
  { label: "Sân 5 người", count: 18, isSelected: true },
  { label: "Sân 7 người", count: 14, isSelected: true },
  { label: "Sân 11 người", count: 5, isSelected: false },
];

const AREA_FILTERS = [
  { label: "Tân Bình", count: 8, isSelected: true },
  { label: "Quận 7", count: 6, isSelected: false },
  { label: "Bình Thạnh", count: 7, isSelected: false },
  { label: "Tân Phú", count: 5, isSelected: false },
  { label: "Gò Vấp", count: 6, isSelected: false },
  { label: "TP. Thủ Đức", count: 9, isSelected: false },
];

const TIME_SLOT_FILTERS = [
  { label: "Buổi sáng", timeRange: "05:00 – 11:00", isSelected: false },
  { label: "Buổi chiều", timeRange: "14:00 – 17:30", isSelected: false },
  { label: "Buổi tối (Giờ vàng)", timeRange: "17:30 – 22:00", isSelected: true },
];

function FilterContent() {
  return (
    <div className="divide-y divide-light-green/70">
      {/* Nhóm 1: Loại sân bóng */}
      <div className="py-4 first:pt-0">
        <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-forest">
          Loại sân bóng
        </h3>
        <div className="mt-3 space-y-2.5">
          {FIELD_TYPE_FILTERS.map((item) => (
            <label
              key={item.label}
              className="flex items-center justify-between gap-2 font-body text-sm text-ink cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`flex h-4.5 w-4.5 items-center justify-center rounded-md border ${
                    item.isSelected
                      ? "border-emerald bg-emerald text-white"
                      : "border-soft-green bg-white"
                  }`}
                >
                  {item.isSelected && <Check size={12} strokeWidth={3} />}
                </span>
                <span className={item.isSelected ? "font-semibold text-forest" : ""}>
                  {item.label}
                </span>
              </span>
              <span className="rounded-md bg-pale-green px-2 py-0.5 font-body text-xs font-medium text-ink-muted">
                {item.count}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Nhóm 2: Khu vực Quận / Huyện */}
      <div className="py-4">
        <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-forest">
          Khu vực Quận / Huyện
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
          {AREA_FILTERS.map((area) => (
            <label
              key={area.label}
              className="flex items-center justify-between gap-2 font-body text-sm text-ink cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span
                  className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border ${
                    area.isSelected
                      ? "border-emerald bg-emerald text-white"
                      : "border-soft-green bg-white"
                  }`}
                >
                  {area.isSelected && <Check size={12} strokeWidth={3} />}
                </span>
                <span
                  className={area.isSelected ? "font-semibold text-forest" : ""}
                >
                  {area.label}
                </span>
              </span>
              <span className="rounded-md bg-pale-green px-2 py-0.5 font-body text-xs font-medium text-ink-muted">
                {area.count}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Nhóm 3: Khung giờ đặt sân */}
      <div className="pt-4">
        <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-forest">
          Khung giờ đặt sân
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {TIME_SLOT_FILTERS.map((slot) => (
            <div
              key={slot.label}
              className={`rounded-xl border px-3 py-2 font-body text-xs cursor-pointer ${
                slot.isSelected
                  ? "border-emerald bg-pale-green text-forest font-semibold"
                  : "border-light-green bg-white text-ink-muted hover:border-emerald"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span>{slot.label}</span>
                <span className="font-heading text-xs font-bold text-emerald">
                  {slot.timeRange}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== 2. COMPONENT BỘ LỌC DÙNG CHUNG MOBILE & DESKTOP =====
export default function SearchFilters() {
  return (
    <>
      <details className="group lg:hidden rounded-2xl border border-light-green bg-page shadow-[0_2px_8px_rgba(24,56,45,0.04)] overflow-hidden">
        <summary className="flex list-none items-center justify-between px-4 py-3.5 cursor-pointer select-none">
          <div className="flex items-center gap-2 text-forest">
            <SlidersHorizontal size={17} className="text-emerald" />
            <span className="font-heading text-lg font-bold uppercase tracking-wide">
              Bộ lọc tìm kiếm
            </span>
            <span className="rounded-full bg-emerald px-2 py-0.5 font-body text-[11px] font-bold text-white">
              3 đang chọn
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-body text-xs font-semibold text-emerald">
            <span className="group-open:hidden">Mở bộ lọc</span>
            <span className="hidden group-open:inline">Thu gọn</span>
            <ChevronDown
              size={16}
              className="transition-transform duration-200 group-open:rotate-180"
            />
          </div>
        </summary>

        <div className="border-t border-light-green px-4 pb-5 pt-4">
          <FilterContent />
          <div className="mt-4 flex items-center justify-between border-t border-light-green/70 pt-3">
            <button
              type="button"
              className="inline-flex items-center gap-1 font-body text-xs font-semibold text-ink-muted hover:text-forest"
            >
              <RotateCcw size={12} />
              <span>Đặt lại mặc định</span>
            </button>
          </div>
        </div>
      </details>

      <aside
        aria-label="Bộ lọc tìm kiếm sân"
        className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-light-green bg-page p-6 shadow-[0_2px_8px_rgba(24,56,45,0.04)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-light-green pb-4">
          <div className="flex items-center gap-2 text-forest">
            <SlidersHorizontal size={18} className="text-emerald" />
            <h2 className="font-heading text-xl font-bold uppercase tracking-wide">
              Bộ lọc tìm kiếm
            </h2>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 font-body text-xs font-semibold text-emerald hover:text-forest cursor-pointer"
          >
            <RotateCcw size={12} />
            <span>Đặt lại</span>
          </button>
        </div>

        <FilterContent />
      </aside>
    </>
  );
}