import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TODAY_DATE, buildMonthCalendar } from "../../utils/date-utils";

// ===== COMPONENT BẢNG LỊCH THÁNG DÙNG CHUNG =====
export default function CalendarPicker({ value, onChange }) {
  const [view, setView] = useState(() => {
    const [year, month] = (value || TODAY_DATE).split("-").map(Number);
    return { year, month };
  });

  const calendarCells = useMemo(
    () => buildMonthCalendar(view.year, view.month),
    [view.year, view.month]
  );

  const handleShiftMonth = (delta) => {
    setView((current) => {
      let nextMonth = current.month + delta;
      let nextYear = current.year;
      if (nextMonth < 1) {
        nextMonth = 12;
        nextYear -= 1;
      } else if (nextMonth > 12) {
        nextMonth = 1;
        nextYear += 1;
      }
      return { year: nextYear, month: nextMonth };
    });
  };

  return (
    <div>
      {/* 1. Header tháng/năm */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Tháng trước"
          onClick={() => handleShiftMonth(-1)}
          className="flex size-7 items-center justify-center rounded-lg text-heading transition-colors hover:bg-surface-muted cursor-pointer"
        >
          <ChevronLeft size={16} />
        </button>

        <span className="font-heading text-base font-semibold tracking-wide text-heading">
          Tháng {view.month}, {view.year}
        </span>

        <button
          type="button"
          aria-label="Tháng sau"
          onClick={() => handleShiftMonth(1)}
          className="flex size-7 items-center justify-center rounded-lg text-heading transition-colors hover:bg-surface-muted cursor-pointer"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* 2. Hàng thứ */}
      <div className="mb-1 grid grid-cols-7 text-center font-heading text-xs font-semibold text-accent">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((weekday) => (
          <div key={weekday} className="py-1">
            {weekday}
          </div>
        ))}
      </div>

      {/* 3. Lưới các ngày */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell) => {
          const isToday = cell.dateString === TODAY_DATE;
          const isSelected = cell.dateString === value;
          const isPast = cell.dateString < TODAY_DATE;

          return (
            <button
              key={cell.dateString}
              type="button"
              disabled={isPast}
              onClick={() => !isPast && onChange?.(cell.dateString)}
              className={`flex h-9 items-center justify-center rounded-lg text-xs font-medium transition-all ${
                isPast
                  ? "cursor-not-allowed opacity-30 text-ink-muted"
                  : "cursor-pointer"
              } ${
                isSelected
                  ? "bg-emerald text-white font-bold shadow-xs"
                  : isToday
                    ? "border border-accent text-accent font-bold hover:bg-surface-muted"
                    : cell.isCurrentMonth
                      ? "text-ink hover:bg-surface-muted hover:text-heading"
                      : "text-ink-muted/50 hover:bg-surface-muted/50"
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {/* 4. Nút chọn nhanh Hôm nay */}
      <div className="mt-3 flex justify-end border-t border-border-subtle pt-2">
        <button
          type="button"
          onClick={() => onChange?.(TODAY_DATE)}
          className="font-heading text-xs font-semibold uppercase tracking-wider text-accent transition-colors hover:text-heading cursor-pointer"
        >
          Hôm nay
        </button>
      </div>
    </div>
  );
}
