import { Calendar } from "lucide-react";
import {
  TODAY_DATE,
  formatWeekdayAndDate,
  getDayOfWeek,
} from "../../utils/date-utils";
import CalendarPicker from "../ui/calendar-picker";

function getRelativeDateBadge(dateString) {
  if (!dateString) return "";
  if (dateString === TODAY_DATE) return "Hôm nay";

  const [year, month, day] = dateString.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = TODAY_DATE.split("-").map(Number);
  const diffDays = Math.round(
    (Date.UTC(year, month - 1, day) -
      Date.UTC(todayYear, todayMonth - 1, todayDay)) /
      86400000
  );

  if (diffDays === 1) return "Ngày mai";

  const dayOfWeek = getDayOfWeek(year, month, day);
  if (dayOfWeek === 0 || dayOfWeek === 6) return "Cuối tuần";

  return "";
}

// ===== COMPONENT Ô CHỌN NGÀY CHƠI TRONG SEARCH BAR =====
export default function DateInput({ value, onChange, isOpen, onToggle }) {
  const relativeDateBadge = getRelativeDateBadge(value);

  return (
    <div className="relative">
      <span className="mb-1.5 flex items-center gap-1.5 font-heading text-sm font-semibold uppercase tracking-wider text-heading">
        <Calendar size={14} className="text-accent shrink-0" />
        <span>Ngày chơi</span>
      </span>

      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 font-body text-sm font-medium transition-all cursor-pointer ${
          value ? "text-ink" : "text-ink-muted"
        } ${
          isOpen
            ? "border-accent bg-surface ring-2 ring-accent/20"
            : "border-white dark:border-border-subtle bg-surface hover:border-accent/60"
        }`}
      >
        <span className="truncate">
          {value ? formatWeekdayAndDate(value) : "Chọn ngày"}
        </span>
        <span className="ml-2 flex shrink-0 items-center gap-2">
          {relativeDateBadge && (
            <span className="rounded-md bg-surface-muted px-2 py-0.5 font-body text-xs font-semibold text-accent">
              {relativeDateBadge}
            </span>
          )}
          <Calendar size={15} className="shrink-0 text-accent" />
        </span>
      </button>

      {/* Bảng lịch tháng dùng chung xổ xuống rộng bằng khít ô input */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 w-full min-w-[260px] rounded-xl border border-border-subtle bg-surface-elevated p-3.5 shadow-2xl font-body">
          <CalendarPicker value={value} onChange={onChange} />
        </div>
      )}
    </div>
  );
}
