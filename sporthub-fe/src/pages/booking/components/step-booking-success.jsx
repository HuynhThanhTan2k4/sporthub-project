import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Home,
  Map,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import { formatWeekdayAndDate } from "../../../utils/date-utils";
import { formatCurrencyVnd } from "../../../utils/format-utils";
import { handleFieldImageError } from "../../../utils/image-utils";
import Button from "../../../components/ui/button";

// ===== 1. NHÃN HIỂN THỊ TRẠNG THÁI THANH TOÁN =====
const PAYMENT_STATUS_META = {
  PAID: {
    label: "Đã thanh toán toàn bộ",
    badgeClass: "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
  PARTIALLY_PAID: {
    label: "Đã cọc 30%",
    badgeClass: "border-champagne dark:border-gold/45 bg-[#FEF9EC] dark:bg-amber-950/40 text-[#9A7414] dark:text-champagne",
  },
  UNPAID: {
    label: "Thanh toán tại sân",
    badgeClass: "border-border-subtle bg-surface-muted text-ink-muted",
  },
};

function DetailRow({ label, value, valueClassName = "text-heading" }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <span className="shrink-0 font-body text-sm font-normal text-ink-muted">
        {label}
      </span>
      <span
        className={`font-body text-sm font-semibold sm:text-right ${valueClassName}`}
      >
        {value}
      </span>
    </div>
  );
}

// ===== 2. BƯỚC 5: ĐẶT SÂN THÀNH CÔNG =====
export default function StepBookingSuccess({
  field,
  selectedDate,
  selectedBooking,
  contactInfo,
  bookingOrder,
}) {
  const [isCopiedCode, setIsCopiedCode] = useState(false);

  const { subField, slot } = selectedBooking;
  const paidAmount = bookingOrder.paidAmount || 0;
  const remainingAmount = Math.max(0, bookingOrder.totalAmount - paidAmount);
  const paymentMeta =
    PAYMENT_STATUS_META[bookingOrder.paymentStatus] || PAYMENT_STATUS_META.UNPAID;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(bookingOrder.bookingCode);
    } catch {
      // Bỏ qua nếu trình duyệt chặn quyền clipboard
    }
    setIsCopiedCode(true);
    setTimeout(() => setIsCopiedCode(false), 1500);
  };

  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      {/* 2.1. Đầu thẻ: Thông báo thành công + Mã đơn + Trạng thái đơn */}
      <div className="border-b border-border-subtle bg-surface-muted/40 px-5 py-6 text-center sm:px-6">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/12 text-accent">
          <CheckCircle2 size={30} />
        </span>

        <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wide text-heading">
          Đặt sân thành công
        </h1>
        <p className="mt-1 font-body text-sm text-ink-muted">
          Cảm ơn bạn đã đặt sân tại SPORTHUB. Vui lòng lưu lại mã đơn để đối chiếu khi nhận sân.
        </p>

        {/* Cụm badge Mã đơn + Trạng thái đơn + Trạng thái thanh toán */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 font-body text-xs font-bold text-heading transition-colors hover:border-accent cursor-pointer"
          >
            <span className="font-mono">Mã đơn: {bookingOrder.bookingCode}</span>
            {isCopiedCode ? (
              <Check size={13} className="text-accent" />
            ) : (
              <Copy size={13} className="text-ink-muted" />
            )}
          </button>

          <span className="inline-flex items-center rounded-lg border border-emerald-500/30 bg-emerald-500/12 px-3 py-1.5 font-body text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Đã xác nhận
          </span>

          <span
            className={`inline-flex items-center rounded-lg border px-3 py-1.5 font-body text-xs font-semibold ${paymentMeta.badgeClass}`}
          >
            {paymentMeta.label}
          </span>
        </div>
      </div>

      {/* 2.2. Thân thẻ 1 cột gọn: Ảnh sân -> Chi tiết lịch & người đặt -> Tổng kết tiền */}
      <div className="space-y-4 p-5 sm:p-6">
        {/* Khối ảnh và thông tin cơ sở sân */}
        <div className="flex items-start gap-4 rounded-xl border border-border-subtle bg-surface-muted/40 p-3.5">
          <img
            src={field.coverImage}
            alt={field.name}
            onError={handleFieldImageError}
            className="size-20 shrink-0 rounded-xl border border-border-subtle object-cover"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-heading text-lg font-bold uppercase leading-tight text-heading">
              {field.name}
            </h2>
            <p className="mt-1 flex items-start gap-1.5 font-body text-xs text-ink-muted">
              <MapPin size={13} className="mt-0.5 shrink-0 text-accent" />
              <span>{field.address}</span>
            </p>
            {field.phone && (
              <p className="mt-1 flex items-center gap-1.5 font-body text-xs font-semibold text-heading">
                <Phone size={12} className="shrink-0 text-accent" />
                <span>{field.phone}</span>
              </p>
            )}
          </div>
        </div>

        {/* Chi tiết lịch đá & người đặt */}
        <div className="divide-y divide-border-subtle/70 rounded-xl border border-border-subtle bg-surface px-4 py-1">
          <DetailRow label="Sân con" value={`${subField.name} (${subField.type})`} />
          <DetailRow label="Ngày thi đấu" value={formatWeekdayAndDate(selectedDate)} />
          <DetailRow
            label="Khung giờ"
            value={`${slot.startTime} – ${slot.endTime} (90 phút)`}
          />
          <DetailRow
            label="Người đặt"
            value={
              <span className="inline-flex items-center gap-2">
                <span>{contactInfo.fullName}</span>
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                />
                <span>{contactInfo.phone}</span>
              </span>
            }
          />
          {contactInfo.email && <DetailRow label="Email" value={contactInfo.email} />}
          {contactInfo.note && <DetailRow label="Ghi chú" value={contactInfo.note} />}
        </div>

        {/* Tóm tắt thanh toán */}
        <div className="divide-y divide-border-subtle/70 rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-1">
          <DetailRow
            label="Tổng tiền sân"
            value={formatCurrencyVnd(bookingOrder.totalAmount)}
          />
          <DetailRow
            label="Đã thanh toán"
            value={formatCurrencyVnd(paidAmount)}
            valueClassName="text-accent"
          />
          <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <span className="shrink-0 font-body text-sm font-bold text-heading">
              Còn lại thanh toán tại sân
            </span>
            <span
              className={`font-heading text-2xl font-bold leading-none sm:text-right tabular-nums ${
                remainingAmount > 0 ? "text-heading" : "text-accent"
              }`}
            >
              {formatCurrencyVnd(remainingAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* 2.3. Thanh nút điều hướng cuối trang */}
      <div className="flex flex-col gap-2.5 border-t border-border-subtle bg-surface-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {field.googleMapsUrl ? (
          <Button
            variant="secondary"
            href={field.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-heading"
          >
            <Map size={15} className="text-accent" />
            <span>Mở Google Maps</span>
          </Button>
        ) : (
          <span />
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Button variant="secondary" to="/account/bookings">
            <span>Lịch đặt của tôi</span>
          </Button>

          <Button variant="secondary" to="/fields">
            <Search size={15} />
            <span>Đặt thêm sân</span>
          </Button>

          <Button to="/home">
            <Home size={15} className="text-champagne" />
            <span>Về trang chủ</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
