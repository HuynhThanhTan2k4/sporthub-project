import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Clock,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { cancelBookingOrder, confirmBookingPayment } from "../../../services/booking-api";
import { formatWeekdayAndDate } from "../../../utils/date-utils";
import { formatCurrencyVnd } from "../../../utils/format-utils";
import QrPaymentBox from "./qr-payment-box";
import Button from "../../../components/ui/button";

function formatCountdown(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const seconds = String(safeSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function StepPaymentCheckout({
  field,
  selectedDate,
  selectedBooking,
  contactInfo,
  bookingOrder,
  isPeakHour,
  onCancelHold,
  onCompletePayment,
}) {
  const [selectedMethod, setSelectedMethod] = useState(() =>
    isPeakHour ? "QR_DEPOSIT" : "PAY_LATER"
  );
  const [expiresAtMs] = useState(() => bookingOrder.expiresAtMs || Date.now() + 180 * 1000);
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000))
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const isExpired = secondsLeft <= 0;
  const isUrgent = secondsLeft > 0 && secondsLeft <= 30;

  useEffect(() => {
    if (isExpired) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAtMs, isExpired]);

  useEffect(() => {
    if (!isCancelModalOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCancelModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCancelModalOpen]);

  const depositPercent = bookingOrder.depositPercent ?? selectedBooking.slot.depositPercent ?? 30;
  const paymentOptions = [
    ...(!isPeakHour
      ? [
          {
            id: "PAY_LATER",
            title: "Thanh toán khi đá xong",
            description: "Không cần cọc trước, thanh toán trực tiếp tại sân.",
            amount: 0,
            amountLabel: "",
          },
        ]
      : []),
    {
      id: "QR_DEPOSIT",
      title: `Thanh toán cọc ${depositPercent}% qua QR`,
      description: "Chuyển khoản nhanh qua VietQR / MoMo; phần còn lại thanh toán tại sân.",
      amount: bookingOrder.depositAmount,
      amountLabel: formatCurrencyVnd(bookingOrder.depositAmount),
    },
    {
      id: "QR_FULL",
      title: "Thanh toán toàn bộ qua QR",
      description: "Thanh toán 100% trước để nhận sân nhanh.",
      amount: bookingOrder.totalAmount,
      amountLabel: formatCurrencyVnd(bookingOrder.totalAmount),
    },
  ];

  const activeOption =
    paymentOptions.find((item) => item.id === selectedMethod) || paymentOptions[0];
  const isQrMethod = activeOption.id !== "PAY_LATER";
  const activeBankQr =
    activeOption.id === "QR_FULL" ? bookingOrder.fullBankQr : bookingOrder.bankQr;

  const handleSelectMethod = (methodId) => {
    setSelectedMethod(methodId);
    setVerifyError("");
  };

  const handleConfirmPayment = async () => {
    if (isExpired || isVerifying) return;
    setVerifyError("");
    setIsVerifying(true);
    try {
      const confirmed = await confirmBookingPayment(bookingOrder.bookingCode, {
        paymentMethod: activeOption.id,
        customerPhone: contactInfo.phone,
      });
      onCompletePayment(confirmed);
    } catch (error) {
      setVerifyError(
        error.message || "Không thể xác nhận thanh toán. Vui lòng kiểm tra lại."
      );
      if (error.status === 422) {
        setSecondsLeft(0);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    try {
      await cancelBookingOrder(bookingOrder.bookingCode, {
        customerPhone: contactInfo.phone,
        reason: "Khách hủy tại bước thanh toán",
      });
    } catch {
      // Nếu đơn đã hết hạn hoặc hủy trước đó vẫn cho quay về trang chi tiết sân
    } finally {
      setIsCancelling(false);
      onCancelHold();
    }
  };

  if (isExpired) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-surface p-6 sm:p-8 text-center shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/12 text-rose-600 dark:text-rose-400">
          <AlertCircle size={26} />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold uppercase tracking-wide text-heading">
          Thanh toán không thành công
        </h1>
        <p className="mx-auto mt-2 max-w-md font-body text-sm text-ink-muted">
          Đơn <strong className="text-heading">{bookingOrder.bookingCode}</strong> đã quá hạn thời
          gian giữ chỗ, vui lòng chọn lại sân và thanh toán.
        </p>
        <Button onClick={onCancelHold} className="mt-6">
          <RotateCcw size={15} className="text-champagne" />
          <span>Chọn lại sân</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h1 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading">
            Chọn phương thức thanh toán
          </h1>
          <p className="mt-0.5 font-body text-sm text-ink-muted">
            Mã đơn: <strong className="text-heading font-mono">{bookingOrder.bookingCode}</strong>
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div
            aria-live="polite"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 ${
              isUrgent
                ? "border-rose-500/30 bg-rose-500/12 text-rose-600 dark:text-rose-300"
                : "border-border-subtle bg-surface-muted text-heading"
            }`}
          >
            <Clock size={14} className={isUrgent ? "text-rose-500" : "text-accent"} />
            <span className="font-body text-xs font-medium">
              Thời gian giữ chỗ còn lại{" "}
              <strong className="font-bold tabular-nums">
                {formatCountdown(secondsLeft)}
              </strong>
            </span>
          </div>

          <button
            type="button"
            aria-expanded={isDetailOpen}
            onClick={() => setIsDetailOpen((prev) => !prev)}
            className="group inline-flex items-center gap-1 font-body text-xs font-bold text-accent transition-colors hover:text-heading cursor-pointer"
          >
            <span className="group-hover:underline underline-offset-2">
              {isDetailOpen ? "Ẩn chi tiết" : "Chi tiết"}
            </span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${isDetailOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {isDetailOpen && (
        <div className="grid grid-cols-1 gap-4 border-b border-border-subtle bg-surface-muted/50 px-5 py-4 sm:grid-cols-2 sm:px-6 font-body text-sm">
          <div className="space-y-1.5">
            <p className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
              Thông tin sân
            </p>
            <p className="text-ink-muted">
              Sân bóng: <strong className="font-semibold text-heading">{field.name}</strong>
            </p>
            <p className="text-ink-muted">
              Sân con:{" "}
              <strong className="font-semibold text-heading">
                {selectedBooking.subField.name} ({selectedBooking.subField.type})
              </strong>
            </p>
            <p className="flex flex-wrap items-center gap-1.5 text-ink-muted">
              <span>Thời gian:</span>
              <strong className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-heading">
                <span>{formatWeekdayAndDate(selectedDate)}</span>
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent/75" />
                <span>
                  {selectedBooking.slot.startTime} – {selectedBooking.slot.endTime}
                </span>
              </strong>
            </p>
            <p className="text-ink-muted">
              Tổng tiền:{" "}
              <strong className="font-semibold text-heading">
                {formatCurrencyVnd(bookingOrder.totalAmount)}
              </strong>
            </p>
          </div>

          <div className="space-y-1.5 border-t border-border-subtle pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <p className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
              Thông tin người đặt
            </p>
            <p className="text-ink-muted">
              Họ và tên:{" "}
              <strong className="font-semibold text-heading">{contactInfo.fullName}</strong>
            </p>
            <p className="text-ink-muted">
              Số điện thoại:{" "}
              <strong className="font-semibold text-heading">{contactInfo.phone}</strong>
            </p>
            {contactInfo.email && (
              <p className="text-ink-muted">
                Email: <strong className="font-semibold text-heading">{contactInfo.email}</strong>
              </p>
            )}
            <p className="text-ink-muted">
              Ghi chú:{" "}
              <strong
                className={
                  contactInfo.note ? "font-semibold text-heading" : "font-normal text-ink-muted"
                }
              >
                {contactInfo.note || "Không có ghi chú"}
              </strong>
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4 p-5 sm:p-6">
        <div role="radiogroup" aria-label="Phương thức thanh toán" className="space-y-3">
          {paymentOptions.map((option) => {
            const isSelected = option.id === activeOption.id;

            return (
              <label
                key={option.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition-all cursor-pointer ${
                  isSelected
                    ? "border-accent bg-surface-muted/75 ring-1 ring-accent/25"
                    : "border-border-subtle bg-surface hover:border-accent/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.id}
                    checked={isSelected}
                    onChange={() => handleSelectMethod(option.id)}
                    className="sr-only"
                  />
                  <span
                    className={`flex size-4.5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isSelected ? "border-accent" : "border-border-subtle"
                    }`}
                  >
                    {isSelected && <span className="size-2 rounded-full bg-accent" />}
                  </span>
                  <div>
                    <span className="block font-body text-sm font-bold text-heading">
                      {option.title}
                    </span>
                    <span className="mt-0.5 block font-body text-xs text-ink-muted">
                      {option.description}
                    </span>
                  </div>
                </div>

                {option.amountLabel && (
                  <span className="shrink-0 font-heading text-lg font-bold text-accent whitespace-nowrap tabular-nums">
                    {option.amountLabel}
                  </span>
                )}
              </label>
            );
          })}
        </div>

        {isQrMethod && (
          <QrPaymentBox
            bookingCode={bookingOrder.bookingCode}
            amount={activeOption.amount}
            bankQr={activeBankQr}
          />
        )}

        {verifyError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/12 px-4 py-3 font-body text-xs font-semibold text-amber-800 dark:text-champagne"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-champagne" />
            <span>{verifyError}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border-subtle bg-surface-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Button
          variant="dangerOutline"
          onClick={() => setIsCancelModalOpen(true)}
          disabled={isVerifying}
        >
          Hủy thanh toán
        </Button>

        <Button onClick={handleConfirmPayment} disabled={isVerifying}>
          {isVerifying ? (
            <>
              <Loader2 size={16} className="animate-spin text-champagne" />
              <span>Đang xác nhận giao dịch...</span>
            </>
          ) : (
            <>
              <span>Hoàn tất</span>
              <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </div>

      {isCancelModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-emerald/55 p-4 backdrop-blur-xs"
          onClick={() => setIsCancelModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface-elevated p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/12 text-rose-600 dark:text-rose-400">
                <AlertCircle size={22} />
              </span>
              <div>
                <h2
                  id="cancel-payment-title"
                  className="font-heading text-xl font-bold uppercase tracking-wide text-heading"
                >
                  Xác nhận hủy giữ chỗ
                </h2>
                <p className="mt-1.5 font-body text-sm leading-relaxed text-ink-muted">
                  Đơn <strong className="text-heading font-mono">{bookingOrder.bookingCode}</strong> sẽ bị hủy và khung giờ sẽ mở lại cho người chơi khác.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setIsCancelModalOpen(false)} disabled={isCancelling}>
                Tiếp tục thanh toán
              </Button>
              <Button variant="danger" onClick={handleConfirmCancel} disabled={isCancelling}>
                {isCancelling ? "Đang hủy..." : "Xác nhận hủy"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
