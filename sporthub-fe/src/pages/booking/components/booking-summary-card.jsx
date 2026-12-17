import { Calendar, Clock, Layers, MapPin, RotateCcw, Zap } from "lucide-react";
import { formatWeekdayAndDate } from "../../../utils/date-utils";
import { formatCurrencyVnd } from "../../../utils/format-utils";
import { handleFieldImageError } from "../../../utils/image-utils";

// ===== THẺ TÓM TẮT ĐƠN ĐẶT SÂN (CỘT PHẢI CỐ ĐỊNH Ở BƯỚC 2–4) =====
export default function BookingSummaryCard({
  field,
  selectedDate,
  selectedBooking,
  canChangeSlot = true,
  onBackToField,
}) {
  const { subField, slot, price } = selectedBooking;
  const depositPercent = slot.depositPercent ?? 30;
  const depositEstimate = Math.round((price * depositPercent) / 100 / 1000) * 1000;

  return (
    <aside
      aria-label="Tóm tắt thông tin sân đã chọn"
      className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)]"
    >
      {/* 1. Đầu thẻ: Ảnh và tên cụm sân */}
      <div className="flex items-start gap-3.5 p-4 sm:p-5">
        <img
          src={field.coverImage}
          alt={field.name}
          onError={handleFieldImageError}
          className="size-16 shrink-0 rounded-xl border border-border-subtle object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="font-body text-xs font-bold uppercase tracking-wider text-accent">
            Cụm sân đã chọn
          </p>
          <h2 className="mt-0.5 font-heading text-lg font-bold uppercase leading-tight text-heading line-clamp-2">
            {field.name}
          </h2>
          <p className="mt-1 flex items-start gap-1 font-body text-xs text-ink-muted">
            <MapPin size={13} className="mt-0.5 shrink-0 text-accent" />
            <span className="line-clamp-2">{field.address}</span>
          </p>
        </div>
      </div>

      {/* 2. Chi tiết sân con, ngày và khung giờ */}
      <div className="space-y-2.5 border-t border-border-subtle px-4 py-4 sm:px-5 font-body text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-normal text-ink-muted">
            <Layers size={14} className="text-accent" />
            Sân thi đấu
          </span>
          <strong className="font-semibold text-heading">
            {subField.name} ({subField.type})
          </strong>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-normal text-ink-muted">
            <Calendar size={14} className="text-accent" />
            Ngày đá
          </span>
          <strong className="font-semibold text-heading">
            {formatWeekdayAndDate(selectedDate)}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-normal text-ink-muted">
            <Clock size={14} className="text-accent" />
            Khung giờ
          </span>
          <strong className="font-semibold text-accent">
            {slot.startTime} – {slot.endTime} (90 phút)
          </strong>
        </div>

        {/* Chính sách khung giờ */}
        <div className="pt-1">
          {slot.isPeakHour ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-champagne dark:border-gold/45 bg-[#FEF9EC] dark:bg-amber-950/40 px-3 py-2 text-xs font-semibold text-[#9A7414] dark:text-champagne">
              <Zap size={13} className="shrink-0 fill-gold text-gold" />
              <span>Giờ vàng</span>
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-gold" />
              <span>Yêu cầu cọc tối thiểu 30% qua QR</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-surface-muted/75 px-3 py-2 text-xs font-semibold text-accent">
              <span>Giờ thường</span>
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent/75" />
              <span>Hỗ trợ trả sau 0đ hoặc chuyển khoản QR</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. Tổng tiền dự tính & nút đổi ca */}
      <div className="border-t border-border-subtle bg-surface-muted/40 px-4 py-4 sm:px-5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-body text-sm font-medium text-ink-muted">
            Tổng tiền dự tính
          </span>
          <span className="font-heading text-2xl font-bold leading-none text-heading tabular-nums">
            {formatCurrencyVnd(price)}
          </span>
        </div>

        {slot.isPeakHour && (
          <div className="mt-1.5 flex items-center justify-between gap-2 font-body text-xs text-ink-muted">
            <span>Cọc tối thiểu (30%)</span>
            <strong className="font-semibold text-[#9A7414] dark:text-champagne tabular-nums">
              {formatCurrencyVnd(depositEstimate)}
            </strong>
          </div>
        )}

        {canChangeSlot && (
          <button
            type="button"
            onClick={onBackToField}
            className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-2 font-body text-sm font-semibold text-ink-muted transition-colors hover:border-accent hover:text-heading cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Đổi sân hoặc khung giờ khác</span>
          </button>
        )}
      </div>
    </aside>
  );
}
