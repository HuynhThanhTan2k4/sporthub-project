import { useMemo, useState } from "react";
import { Lock, Zap } from "lucide-react";
import {
  SCHEDULE_SLOTS_90M,
  buildGroupSchedules,
  formatShortPrice,
} from "../../../data/mock-field-detail";

// ===== 1. CHÚ THÍCH TRẠNG THÁI (ĐÃ GỘP GIỮ CHỖ VÀO ĐÃ ĐẶT) =====
const SLOT_LEGEND_ITEMS = [
  { label: "Trống (trả sau 0đ)", swatchClass: "border-soft-green bg-white" },
  { label: "Giờ vàng (cần cọc QR)", swatchClass: "border-champagne bg-[#FEF9EC]" },
  { label: "Đang chọn", swatchClass: "border-forest bg-emerald" },
  { label: "Đã đặt", swatchClass: "border-slate-200 bg-slate-100" },
  { label: "Qua giờ", symbol: "—" },
];

// Màu nền + chữ của ô trống theo trạng thái
const SLOT_TONE = {
  selected: "border-forest bg-emerald text-white shadow-sm ring-2 ring-emerald/20",
  peak: "border-champagne bg-[#FEF9EC] text-forest hover:border-gold hover:bg-[#FCF2D6]",
  regular: "border-soft-green/75 bg-white text-forest hover:border-emerald hover:bg-pale-green/60",
};

// ===== 2. MỘT Ô TRONG LƯỚI LỊCH =====
function SlotCell({ status, price, isPeakHour, isSelected, onSelect }) {
  if (status === "PAST") {
    return (
      <div
        aria-label="Qua giờ"
        className="flex h-13 items-center justify-center text-sm font-bold text-slate-300"
      >
        —
      </div>
    );
  }

  // HOLDING (đang chờ thanh toán) hiển thị giống BOOKED
  if (status === "BOOKED" || status === "HOLDING") {
    return (
      <div className="flex h-13 items-center justify-center gap-1 rounded-xl bg-slate-100 font-body text-xs font-semibold text-slate-400">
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

      {/* Chỉ giờ vàng có dòng phụ; giờ thường đã có chú thích "trả sau 0đ" */}
      {isPeakHour && (
        <span
          className={`mt-1 inline-flex items-center gap-0.5 font-body text-xs font-semibold leading-none ${
            isSelected ? "text-champagne" : "text-[#9A7414]"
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

// ===== 3. KHỐI 3: BẢNG LỊCH THEO TAB LOẠI SÂN (SÂN 5 / 7 / 11) =====
export default function FieldScheduleTabs({
  fieldId,
  subFieldGroups,
  activeType,
  selectedDate,
  selectedBooking,
  onChangeType,
  onSelectSlot,
}) {
  // 3.1. Cột giờ đang được rê chuột/focus (hàng sân được tô sáng bằng CSS group-hover)
  const [hoveredSlotId, setHoveredSlotId] = useState(null);

  // 3.2. Lịch trạng thái + số ca trống của từng loại sân
  const schedules = useMemo(
    () => buildGroupSchedules(fieldId, selectedDate, subFieldGroups),
    [fieldId, selectedDate, subFieldGroups]
  );

  const activeSchedule =
    schedules.find((item) => item.group.type === activeType) || schedules[0];

  if (!activeSchedule) return null;

  const { group: activeGroup, rows: activeRows } = activeSchedule;

  return (
    <div className="overflow-hidden rounded-2xl border border-light-green bg-white shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      {/* 3.3. Thanh Tab gạch chân chọn loại sân + thông tin giá */}
      <div className="flex flex-col gap-1 border-b border-light-green/70 px-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Chọn loại sân"
          className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {schedules.map(({ group, availableCount }) => {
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
                    ? "border-emerald text-forest"
                    : "border-transparent text-ink-muted hover:text-forest"
                }`}
              >
                <span className="font-heading text-sm font-bold uppercase tracking-wide whitespace-nowrap">
                  {group.type}
                </span>
                <span
                  className={`font-body text-xs font-semibold whitespace-nowrap ${
                    isActive ? "text-emerald" : "text-ink-muted/80"
                  }`}
                >
                  {availableCount} ca trống
                </span>
              </button>
            );
          })}
        </div>

        {/* Thông tin số sân con & khung giá của tab đang mở */}
        <p className="flex flex-wrap items-center gap-2 pb-2.5 lg:pb-0 font-body text-xs font-medium text-ink-muted">
          <span>{activeGroup.subFields.length} sân con</span>
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emerald/75" />
          <span>
            Giá{" "}
            <strong className="text-forest">
              {formatShortPrice(activeGroup.regularPrice)} – {formatShortPrice(activeGroup.peakPrice)}
            </strong>{" "}
            / 90 phút
          </span>
        </p>
      </div>

      {/* 3.4. Chú thích + lưới lịch của tab đang chọn */}
      <div role="tabpanel">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-light-green/70 px-5 py-2.5 font-body text-xs font-semibold text-ink-muted">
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

        <div className="overflow-x-auto">
          <table
            className="w-full min-w-[960px] border-separate border-spacing-0"
            onMouseLeave={() => setHoveredSlotId(null)}
          >
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-28 min-w-[104px] border-r border-b border-light-green/70 bg-white px-4 py-3 text-center font-heading text-sm font-bold uppercase tracking-wider text-ink-muted">
                  Chọn sân
                </th>
                {SCHEDULE_SLOTS_90M.map((slot) => (
                  <th
                    key={slot.id}
                    className={`min-w-[102px] whitespace-nowrap border-b border-light-green/70 px-1.5 py-3 text-center font-heading text-sm font-bold tracking-wide transition-colors duration-150 ${
                      hoveredSlotId === slot.id ? "bg-page text-emerald" : "bg-white text-forest"
                    }`}
                  >
                    {slot.startTime} – {slot.endTime}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {activeRows.map(({ subField, statuses }) => (
                <tr key={subField.id} className="group/row">
                  {/* Cột sticky dùng nền đặc; tự sáng khi rê chuột/focus vào bất kỳ ô nào cùng hàng */}
                  <td className="sticky left-0 z-10 whitespace-nowrap border-r border-b border-light-green/70 bg-white px-4 py-2 text-center font-heading text-base font-bold uppercase tracking-wide text-forest transition-colors duration-150 group-last/row:border-b-0 group-hover/row:bg-page group-hover/row:text-emerald group-focus-within/row:bg-page group-focus-within/row:text-emerald">
                    {subField.name}
                  </td>

                  {SCHEDULE_SLOTS_90M.map((slot, slotIdx) => {
                    const isSelected =
                      selectedBooking?.subField.id === subField.id &&
                      selectedBooking?.slot.id === slot.id;

                    return (
                      <td
                        key={slot.id}
                        onMouseEnter={() => setHoveredSlotId(slot.id)}
                        onFocus={() => setHoveredSlotId(slot.id)}
                        className="border-b border-light-green/50 p-1.5 group-last/row:border-b-0"
                      >
                        <SlotCell
                          status={statuses[slotIdx]}
                          price={slot.isPeakHour ? subField.peakPrice : subField.regularPrice}
                          isPeakHour={slot.isPeakHour}
                          isSelected={isSelected}
                          onSelect={() => onSelectSlot(subField, slot)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
