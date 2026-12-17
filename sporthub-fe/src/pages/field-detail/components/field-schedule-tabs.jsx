import { useState } from "react";
import { AlertCircle, CalendarX2, Loader2, Lock, Zap } from "lucide-react";
import { formatShortPrice } from "../../../utils/format-utils";
import Button from "../../../components/ui/button";

// ===== 1. CHÚ THÍCH TRẠNG THÁI & MÀU Ô LỊCH =====
const SLOT_LEGEND_ITEMS = [
  { label: "Trống (trả sau 0đ)", swatchClass: "border-soft-green bg-surface" },
  { label: "Giờ vàng (cần cọc QR)", swatchClass: "border-champagne bg-[#FEF9EC] dark:bg-amber-950/50" },
  { label: "Đang chọn", swatchClass: "border-forest bg-emerald" },
  { label: "Đã đặt", swatchClass: "border-slate-200 dark:border-border-subtle bg-slate-100 dark:bg-white/10" },
  { label: "Qua giờ", symbol: "—" },
];

const SLOT_TONE = {
  selected: "border-forest bg-emerald text-white shadow-sm ring-2 ring-emerald/25",
  peak: "border-champagne dark:border-gold/45 bg-[#FEF9EC] dark:bg-amber-950/40 text-forest dark:text-champagne hover:border-gold hover:bg-[#FCF2D6] dark:hover:bg-amber-900/50",
  regular: "border-soft-green/75 dark:border-border-subtle bg-surface text-heading hover:border-accent hover:bg-surface-muted",
};

// ===== 2. KHUNG TRẠNG THÁI DÙNG CHUNG (LOADING / LỖI / TRỐNG) =====
function StatusCard({ borderClass = "border-border-subtle", children }) {
  return (
    <div
      className={`flex min-h-60 flex-col items-center justify-center gap-2.5 rounded-2xl border ${borderClass} bg-surface p-8 text-center shadow-[0_2px_8px_rgba(24,56,45,0.04)]`}
    >
      {children}
    </div>
  );
}

// ===== 3. MỘT Ô TRONG LƯỚI LỊCH =====
function SlotCell({ status, price, isPeakHour, isSelected, onSelect }) {
  if (status === "PAST") {
    return (
      <div
        aria-label="Qua giờ"
        className="flex h-13 items-center justify-center text-sm font-bold text-slate-300 dark:text-ink-muted/40"
      >
        —
      </div>
    );
  }

  // HOLDING (đang giữ chỗ chờ thanh toán) hiển thị giống BOOKED
  if (status === "BOOKED" || status === "HOLDING") {
    return (
      <div className="flex h-13 items-center justify-center gap-1 rounded-xl bg-slate-100 dark:bg-white/6 font-body text-xs font-semibold text-slate-400 dark:text-ink-muted/60">
        <Lock size={11} />
        Đã đặt
      </div>
    );
  }

  const tone = isSelected ? "selected" : isPeakHour ? "peak" : "regular";

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={`flex h-13 w-full flex-col items-center justify-center rounded-xl border px-1.5 transition-all cursor-pointer ${SLOT_TONE[tone]}`}
    >
      <span className="font-heading text-base font-bold leading-none">
        {formatShortPrice(price)}
      </span>

      {isPeakHour && (
        <span
          className={`mt-1 inline-flex items-center gap-0.5 font-body text-xs font-semibold leading-none ${
            isSelected ? "text-champagne" : "text-[#9A7414] dark:text-champagne"
          }`}
        >
          <Zap
            size={9}
            className={isSelected ? "fill-champagne text-champagne" : "fill-gold text-gold"}
          />
          Cần cọc
        </span>
      )}
    </button>
  );
}

// ===== 4. BẢNG LỊCH THEO TAB LOẠI SÂN (SÂN 5 / 7 / 11) =====
export default function FieldScheduleTabs({
  scheduleGroups = [],
  activeType,
  selectedBooking,
  isLoading = false,
  errorMessage = "",
  onRetry,
  onChangeType,
  onSelectSlot,
}) {
  const [hoveredSlotId, setHoveredSlotId] = useState(null); // Cột giờ đang rê chuột

  // Lần đầu chưa có dữ liệu mới hiện spinner; khi đổi ngày thì giữ bảng cũ + làm mờ nhẹ
  if (isLoading && scheduleGroups.length === 0) {
    return (
      <StatusCard>
        <Loader2 className="size-6 animate-spin text-emerald" />
        <p className="font-body text-sm font-medium text-ink-muted">
          Đang tải lịch sân trống...
        </p>
      </StatusCard>
    );
  }

  if (errorMessage) {
    return (
      <StatusCard borderClass="border-red-200">
        <AlertCircle className="size-7 text-red-500" />
        <p className="font-body text-sm font-semibold text-forest">{errorMessage}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Thử lại
          </Button>
        )}
      </StatusCard>
    );
  }

  const activeGroup = scheduleGroups.find((item) => item.type === activeType) || scheduleGroups[0];

  if (!activeGroup) {
    return (
      <StatusCard>
        <CalendarX2 className="size-7 text-ink-muted" />
        <p className="font-body text-sm font-semibold text-forest">
          Chưa có lịch hoạt động cho ngày này
        </p>
        <p className="font-body text-xs text-ink-muted">
          Cụm sân hiện chưa mở khung giờ đặt trực tuyến hoặc đang bảo trì.
        </p>
      </StatusCard>
    );
  }

  const priceRangeText =
    activeGroup.minPrice === activeGroup.maxPrice
      ? formatShortPrice(activeGroup.minPrice)
      : `${formatShortPrice(activeGroup.minPrice)} – ${formatShortPrice(activeGroup.maxPrice)}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      {/* 4.1. Thanh Tab gạch chân chọn loại sân + thông tin giá */}
      <div className="flex flex-col gap-1 border-b border-border-subtle px-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Chọn loại sân"
          className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {scheduleGroups.map((group) => {
            const isActive = group.type === activeGroup.type;

            return (
              <button
                key={group.type}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeType(group.type)}
                className={`inline-flex shrink-0 items-baseline gap-2 border-b-2 py-2.5 transition-colors cursor-pointer ${
                  isActive
                    ? "border-accent text-heading"
                    : "border-transparent text-ink-muted hover:text-heading"
                }`}
              >
                <span className="font-heading text-sm font-bold uppercase tracking-wide whitespace-nowrap">
                  {group.type}
                </span>
                <span
                  className={`font-body text-xs font-semibold whitespace-nowrap ${
                    isActive ? "text-accent" : "text-ink-muted/80"
                  }`}
                >
                  {group.availableCount} ca trống
                </span>
              </button>
            );
          })}
        </div>

        <p className="flex flex-wrap items-center gap-2 pb-2.5 lg:pb-0 font-body text-xs font-medium text-ink-muted">
          <span>{activeGroup.subFields.length} sân con</span>
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent/75" />
          <span>
            Giá <strong className="text-heading">{priceRangeText}</strong> / 90 phút
          </span>
        </p>
      </div>

      {/* 4.2. Chú thích + lưới lịch của tab đang chọn */}
      <div role="tabpanel">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-border-subtle px-5 py-2.5 font-body text-xs font-semibold text-ink-muted">
          {SLOT_LEGEND_ITEMS.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              {item.symbol ? (
                <span className="w-3.5 text-center font-bold text-slate-400">{item.symbol}</span>
              ) : (
                <span className={`h-3.5 w-3.5 rounded border ${item.swatchClass}`} />
              )}
              {item.label}
            </span>
          ))}
        </div>

        <div
          className={`overflow-x-auto transition-opacity duration-150 ${
            isLoading ? "opacity-60 pointer-events-none" : ""
          }`}
        >
          <table
            className="w-full min-w-[960px] border-separate border-spacing-0"
            onMouseLeave={() => setHoveredSlotId(null)}
          >
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-28 min-w-[104px] border-r border-b border-border-subtle bg-surface px-4 py-3 text-center font-heading text-sm font-bold uppercase tracking-wider text-ink-muted">
                  Chọn sân
                </th>

                {activeGroup.slots.map((slot) => {
                  const isColSelected = selectedBooking?.slot.id === slot.id;
                  const colTone = isColSelected
                    ? "bg-surface-muted text-accent"
                    : hoveredSlotId === slot.id
                      ? "bg-page text-accent"
                      : "bg-surface text-heading";

                  return (
                    <th
                      key={slot.id}
                      className={`min-w-[102px] whitespace-nowrap border-b border-border-subtle px-1.5 py-3 text-center font-heading text-sm font-bold tracking-wide transition-colors duration-150 ${colTone}`}
                    >
                      {slot.startTime} – {slot.endTime}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {activeGroup.subFields.map((subField) => {
                const isRowSelected = selectedBooking?.subField.id === subField.id;
                const rowTone = isRowSelected
                  ? "bg-surface-muted text-accent"
                  : "bg-surface text-heading group-hover/row:bg-page group-hover/row:text-accent";

                return (
                  <tr key={subField.id} className="group/row">
                    {/* Rê vào cột tên sân thì tắt highlight cột giờ đang giữ trước đó */}
                    <td
                      onMouseEnter={() => setHoveredSlotId(null)}
                      className={`sticky left-0 z-10 whitespace-nowrap border-r border-b border-border-subtle px-4 py-2 text-center font-heading text-base font-bold uppercase tracking-wide transition-colors duration-150 group-last/row:border-b-0 ${rowTone}`}
                    >
                      {subField.name}
                    </td>

                    {activeGroup.slots.map((slot, slotIdx) => (
                      <td
                        key={slot.id}
                        onMouseEnter={() => setHoveredSlotId(slot.id)}
                        className="border-b border-border-subtle/70 p-1.5 group-last/row:border-b-0"
                      >
                        <SlotCell
                          status={subField.statuses[slotIdx]}
                          price={slot.price}
                          isPeakHour={slot.isPeakHour}
                          isSelected={isRowSelected && selectedBooking?.slot.id === slot.id}
                          onSelect={() => onSelectSlot(subField, slot)}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}