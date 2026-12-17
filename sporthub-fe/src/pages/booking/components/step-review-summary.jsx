import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Pencil } from "lucide-react";
import { formatWeekdayAndDate } from "../../../utils/date-utils";
import { formatCurrencyVnd } from "../../../utils/format-utils";
import Button from "../../../components/ui/button";

// ===== 1. HÀNG HIỂN THỊ NHÃN – GIÁ TRỊ DÙNG CHUNG =====
function SummaryRow({ label, value, valueClassName = "text-heading" }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <span className="shrink-0 font-body text-sm font-normal text-ink-muted">
        {label}
      </span>
      <span className={`font-body text-sm font-semibold sm:text-right ${valueClassName}`}>
        {value}
      </span>
    </div>
  );
}

// ===== 2. BƯỚC 3: XÁC NHẬN THÔNG TIN TÓM TẮT =====
export default function StepReviewSummary({
  field,
  selectedDate,
  selectedBooking,
  contactInfo,
  isSubmitting = false,
  errorMessage = "",
  onEditField,
  onEditContact,
  onConfirm,
}) {
  const { subField, slot, price } = selectedBooking;
  const depositPercent = slot.depositPercent ?? 30;
  const depositEstimate = Math.round((price * depositPercent) / 100 / 1000) * 1000;

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      {/* 2.1. Tiêu đề */}
      <div className="border-b border-border-subtle px-5 py-4 sm:px-6">
        <h1 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading">
          Xác nhận thông tin đặt sân
        </h1>
        <p className="mt-1 font-body text-sm text-ink-muted">
          Kiểm tra thông tin sân, khung giờ và thông tin liên hệ.
        </p>
      </div>

      {/* 2.2. Nội dung rà soát 2 khối song song (7 + 5 trên desktop) */}
      <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-12">
        {/* Khối 1: Thông tin sân & ca thi đấu */}
        <section
          aria-label="Thông tin sân và khung giờ"
          className="h-full rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-3.5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
            <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
              1. Thông tin sân & khung giờ
            </h2>
            <button
              type="button"
              onClick={onEditField}
              className="group inline-flex items-center gap-1 font-body text-xs font-bold text-accent transition-colors hover:text-heading cursor-pointer"
            >
              <Pencil size={12} />
              <span className="group-hover:underline underline-offset-2">Đổi ca</span>
            </button>
          </div>

          <div className="divide-y divide-border-subtle/70">
            <SummaryRow label="Sân bóng" value={field.name} />
            <SummaryRow label="Địa chỉ" value={field.address} />
            <SummaryRow label="Sân con" value={`${subField.name} (${subField.type})`} />
            <SummaryRow label="Ngày thi đấu" value={formatWeekdayAndDate(selectedDate)} />
            <SummaryRow
              label="Khung giờ"
              value={`${slot.startTime} – ${slot.endTime} (90 phút)`}
            />
            <SummaryRow
              label="Tổng tiền dự tính"
              value={
                <span className="inline-flex flex-wrap items-center gap-2 sm:justify-end">
                  <span>{formatCurrencyVnd(price)}</span>
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                  />
                  <span>{slot.isPeakHour ? "Giờ vàng" : "Giờ thường"}</span>
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                  />
                  <span>
                    {slot.isPeakHour
                      ? `cọc tối thiểu ${formatCurrencyVnd(depositEstimate)}`
                      : "hỗ trợ trả sau 0đ"}
                  </span>
                </span>
              }
            />
          </div>
        </section>

        {/* Khối 2: Thông tin người đặt */}
        <section
          aria-label="Thông tin người đặt sân"
          className="h-full rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-3.5 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
            <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
              2. Thông tin người đặt
            </h2>
            <button
              type="button"
              onClick={onEditContact}
              className="group inline-flex items-center gap-1 font-body text-xs font-bold text-accent transition-colors hover:text-heading cursor-pointer"
            >
              <Pencil size={12} />
              <span className="group-hover:underline underline-offset-2">Chỉnh sửa</span>
            </button>
          </div>

          <div className="divide-y divide-border-subtle/70">
            <SummaryRow label="Họ và tên" value={contactInfo.fullName} />
            <SummaryRow label="Số điện thoại" value={contactInfo.phone} />
            {contactInfo.email && (
              <SummaryRow label="Email" value={contactInfo.email} />
            )}
            <SummaryRow
              label="Ghi chú"
              value={contactInfo.note || "Không có ghi chú"}
              valueClassName={contactInfo.note ? "text-heading" : "text-ink-muted font-medium"}
            />
          </div>
        </section>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mx-5 mb-4 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/12 px-4 py-3 font-body text-sm font-semibold text-rose-700 dark:text-rose-300 sm:mx-6"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 2.3. Thanh nút điều hướng */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-border-subtle bg-surface-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Button variant="secondary" onClick={onEditContact} disabled={isSubmitting}>
          <ArrowLeft size={15} />
          <span>Quay lại</span>
        </Button>

        <Button onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin text-champagne" />
              <span>Đang giữ chỗ...</span>
            </>
          ) : (
            <>
              <span>Tiếp tục</span>
              <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
