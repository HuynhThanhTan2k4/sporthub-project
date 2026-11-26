import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import {
  TODAY_DATE,
  formatWeekdayAndDate,
  buildMonthCalendar,
  getDayOfWeek,
} from "../../utils/date-utils";

function getRelativeDateBadge(dateString) {
  if (!dateString) return "";
  if (dateString === TODAY_DATE) return "Hôm nay";

  const [year, month, day] = dateString.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = TODAY_DATE.split("-").map(Number);
  const diffDays = Math.round(
    (Date.UTC(year, month - 1, day) - Date.UTC(todayYear, todayMonth - 1, todayDay)) /
      86400000
  );

  if (diffDays === 1) return "Ngày mai";

  const dayOfWeek = getDayOfWeek(year, month, day);
  if (dayOfWeek === 0 || dayOfWeek === 6) return "Cuối tuần";

  return "";
}

// ===== COMPONENT CHỌN NGÀY CHƠI (BẢNG LỊCH) =====
export default function CalendarPicker({ value, onChange, isOpen, onToggle }) {
  const [initialYear, initialMonth] = (value || TODAY_DATE)
    .split("-")
    .map(Number);

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);

  const calendarCells = buildMonthCalendar(viewYear, viewMonth);
  const relativeDateBadge = getRelativeDateBadge(value);

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((year) => year - 1);
    } else {
      setViewMonth((month) => month - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((year) => year + 1);
    } else {
      setViewMonth((month) => month + 1);
    }
  };

  return (
    <div className="relative">
      <span className="mb-1.5 flex items-center gap-1.5 font-heading text-sm font-semibold uppercase tracking-wider text-forest">
        <Calendar size={14} className="text-emerald shrink-0" />
        <span>Ngày chơi</span>
      </span>

      <button
        type="button"
        onClick={onToggle}
        className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 font-body text-sm font-medium transition-all cursor-pointer ${
          value ? "text-ink" : "text-ink-muted"
        } ${
          isOpen
            ? "border-forest bg-white ring-2 ring-forest/15"
            : "border-white bg-white hover:border-forest/40"
        }`}
      >
        <span className="truncate">
          {value ? formatWeekdayAndDate(value) : "Chọn ngày"}
        </span>
        <span className="ml-2 flex shrink-0 items-center gap-2">
          {relativeDateBadge && (
            <span className="rounded-md bg-pale-green px-2 py-0.5 font-body text-xs font-semibold text-emerald">
              {relativeDateBadge}
            </span>
          )}
          <Calendar size={15} className="shrink-0 text-emerald" />
        </span>
      </button>

      {/* Bảng lịch xổ xuống canh sát mép phải */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 w-full min-w-[260px] rounded-xl border border-light-green bg-white p-3.5 shadow-2xl font-body">
          {/* Header tháng/năm */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Tháng trước"
              onClick={handlePrevMonth}
              className="flex size-7 items-center justify-center rounded-lg hover:bg-pale-green text-forest transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-heading text-base font-semibold tracking-wide text-forest">
              Tháng {viewMonth}, {viewYear}
            </span>
            <button
              type="button"
              aria-label="Tháng sau"
              onClick={handleNextMonth}
              className="flex size-7 items-center justify-center rounded-lg hover:bg-pale-green text-forest transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Hàng thứ */}
          <div className="mb-1 grid grid-cols-7 text-center font-heading text-xs font-semibold text-emerald">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((weekday) => (
              <div key={weekday} className="py-1">
                {weekday}
              </div>
            ))}
          </div>

          {/* Lưới các ngày */}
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
                  onClick={() => !isPast && onChange(cell.dateString)}
                  className={`flex h-9 items-center justify-center rounded-lg text-xs font-medium transition-all ${
                    isPast
                      ? "cursor-not-allowed opacity-30 text-ink-muted"
                      : "cursor-pointer"
                  } ${
                    isSelected
                      ? "bg-emerald text-white font-bold shadow-xs"
                      : isToday
                        ? "border border-emerald text-emerald font-bold hover:bg-pale-green"
                        : cell.isCurrentMonth
                          ? "text-ink hover:bg-pale-green hover:text-forest"
                          : "text-ink-muted/50 hover:bg-pale-green/50"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Nút chọn nhanh Hôm nay */}
          <div className="mt-3 border-t border-light-green/60 pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => onChange(TODAY_DATE)}
              className="font-heading text-xs font-semibold uppercase tracking-wider text-emerald hover:text-forest transition-colors cursor-pointer"
            >
              Hôm nay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
