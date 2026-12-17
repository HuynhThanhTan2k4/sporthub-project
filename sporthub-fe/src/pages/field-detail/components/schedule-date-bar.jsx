import { useMemo, useRef, useState } from "react";
import { Calendar } from "lucide-react";
import { useClickOutside } from "../../../hooks/use-click-outside";
import {
  TODAY_DATE,
  addDaysToDateString,
  formatWeekdayAndDate,
  getShortWeekdayLabel,
} from "../../../utils/date-utils";
import CalendarPicker from "../../../components/ui/calendar-picker";

// ===== KHỐI 2: THANH CHỌN NGÀY =====
export default function ScheduleDateBar({ selectedDate, onSelectDate }) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef(null);

  useClickOutside(calendarRef, () => setIsCalendarOpen(false), isCalendarOpen);

  const quickDates = useMemo(
    () => Array.from({ length: 7 }, (_, idx) => addDaysToDateString(TODAY_DATE, idx)),
    []
  );

  const isCustomDateSelected = !quickDates.includes(selectedDate);

  const handleChooseDate = (nextDate) => {
    setIsCalendarOpen(false);
    onSelectDate?.(nextDate);
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* 1. Cụm trái: Tiêu đề gọn + ngày đang chọn + thời lượng 90p/ca */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-accent">
            <Calendar size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-heading leading-tight">
              Lịch đặt sân
            </h2>
            <p className="mt-0.5 flex items-center gap-2 font-body text-xs font-medium text-ink-muted">
              <span>{formatWeekdayAndDate(selectedDate)}</span>
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-emerald/75"
              />
              <span>90 phút/ca</span>
            </p>
          </div>
        </div>

        {/* 2. Cụm phải: Khay Segmented 7 ngày nhanh + vạch ngăn + nút Lịch */}
        <div ref={calendarRef} className="relative min-w-0">
          <div className="flex items-stretch gap-1 overflow-x-auto rounded-xl border border-border-subtle bg-surface-muted/75 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quickDates.map((dateStr) => {
              const [, month, day] = dateStr.split("-");
              const isActive = dateStr === selectedDate;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => handleChooseDate(dateStr)}
                  className={`flex min-w-[68px] sm:min-w-[72px] shrink-0 flex-col items-center justify-center rounded-lg px-2 py-1.5 transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald text-white shadow-xs"
                      : "text-ink hover:bg-border-subtle/40 hover:text-heading"
                  }`}
                >
                  <span
                    className={`font-body text-xs font-semibold leading-tight ${
                      isActive ? "text-light-green" : "text-ink-muted"
                    }`}
                  >
                    {getShortWeekdayLabel(dateStr)}
                  </span>
                  <span className="mt-0.5 font-heading text-base font-bold leading-none">
                    {day}/{month}
                  </span>
                </button>
              );
            })}

            <span
              aria-hidden="true"
              className="my-1.5 w-px shrink-0 bg-border-subtle"
            />

            <button
              type="button"
              aria-expanded={isCalendarOpen}
              onClick={() => setIsCalendarOpen((prev) => !prev)}
              className={`flex min-w-[66px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 transition-all cursor-pointer ${
                isCustomDateSelected
                  ? "bg-emerald text-white shadow-xs"
                  : isCalendarOpen
                    ? "bg-border-subtle/60 text-heading ring-1 ring-accent/30"
                    : "text-heading hover:bg-border-subtle/40"
              }`}
            >
              <Calendar
                size={14}
                className={isCustomDateSelected ? "text-champagne" : "text-accent"}
              />
              <span className="font-body text-xs font-bold leading-tight">
                {isCustomDateSelected
                  ? `${selectedDate.slice(8, 10)}/${selectedDate.slice(5, 7)}`
                  : "Lịch"}
              </span>
            </button>
          </div>

          {/* Popover lịch tháng dùng chung */}
          {isCalendarOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-72 rounded-xl border border-border-subtle bg-surface-elevated p-3.5 shadow-2xl font-body">
              <CalendarPicker value={selectedDate} onChange={handleChooseDate} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
