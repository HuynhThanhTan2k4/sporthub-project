import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Clock,
  FlaskConical,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { formatWeekdayAndDate } from "../../../utils/date-utils";
import { formatCurrencyVnd } from "../../../data/mock-field-detail";
import QrPaymentBox from "./qr-payment-box";
import Button from "../../../components/ui/button";

// ===== 1. ĐỊNH DẠNG ĐỒNG HỒ MM:SS =====
function formatCountdown(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const seconds = String(safeSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

// ===== 2. BƯỚC 4: THANH TOÁN & GIỮ CHỖ 3 PHÚT =====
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
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.ceil((bookingOrder.expiresAt - Date.now()) / 1000))
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const isExpired = secondsLeft <= 0;
  const isUrgent = secondsLeft > 0 && secondsLeft <= 30;

  // Đếm ngược đồng bộ theo mốc expiresAt để không lệch giây khi đổi tab
  useEffect(() => {
    if (isExpired) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((bookingOrder.expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 1000);
    return () => clearInterval(timer);
  }, [bookingOrder.expiresAt, isExpired]);

  // Cho phép nhấn phím Escape để đóng hộp thoại xác nhận hủy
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

  // Danh sách tùy chọn thanh toán: khung giờ vàng tự động ẩn "Thanh toán khi đá xong"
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
      title: "Thanh toán cọc 30% qua QR",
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

  const handleSelectMethod = (methodId) => {
    setSelectedMethod(methodId);
    setVerifyError("");
  };

  // Xử lý bấm "ĐẶT SÂN" (trả sau) hoặc "TÔI ĐÃ THANH TOÁN" (QR)
  const handleConfirmPayment = () => {
    if (isExpired || isVerifying) return;
    setVerifyError("");

    if (!isQrMethod) {
      onCompletePayment({
        paymentMethod: "PAY_LATER",
        paymentStatus: "UNPAID",
        paidAmount: 0,
      });
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onCompletePayment({
        paymentMethod: activeOption.id,
        paymentStatus: activeOption.id === "QR_FULL" ? "PAID" : "PARTIALLY_PAID",
        paidAmount: activeOption.amount,
      });
    }, 600);
  };

  // Trường hợp 3: Hết 3 phút giữ chỗ -> EXPIRED
  if (isExpired) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6 sm:p-8 text-center shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
          <AlertCircle size={26} />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold uppercase tracking-wide text-forest">
          Thanh toán không thành công
        </h1>
        <p className="mx-auto mt-2 max-w-md font-body text-sm text-ink-muted">
          Đơn <strong className="text-forest">{bookingOrder.bookingCode}</strong> đã quá hạn thời
          gian thanh toán, vui lòng đặt lại sân và thanh toán.
        </p>
        <Button onClick={onCancelHold} className="mt-6">
          <RotateCcw size={15} className="text-champagne" />
          <span>Chọn lại sân</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-light-green bg-white shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
      {/* 2.1. Tiêu đề + đồng hồ đếm ngược 03:00 */}
      <div className="flex flex-col gap-3 border-b border-light-green/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h1 className="font-heading text-2xl font-bold uppercase tracking-wide text-forest">
            Chọn phương thức thanh toán
          </h1>
          <p className="mt-0.5 font-body text-sm text-ink-muted">
            Mã đơn: <strong className="text-forest">{bookingOrder.bookingCode}</strong>
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div
            aria-live="polite"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 ${
              isUrgent
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-emerald/25 bg-pale-green text-forest"
            }`}
          >
            <Clock size={14} className={isUrgent ? "text-red-500" : "text-emerald"} />
            <span className="font-body text-xs font-medium">
              Thời gian thanh toán còn lại{" "}
              <strong className="font-bold tabular-nums">
                {formatCountdown(secondsLeft)}
              </strong>
            </span>
          </div>

          <button
            type="button"
            aria-expanded={isDetailOpen}
            onClick={() => setIsDetailOpen((prev) => !prev)}
            className="group inline-flex items-center gap-1 font-body text-xs font-bold text-emerald transition-colors hover:text-forest cursor-pointer"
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

      {/* 2.1b. Khung xổ xuống xem nhanh thông tin sân & thông tin người đặt */}
      {isDetailOpen && (
        <div className="grid grid-cols-1 gap-4 border-b border-light-green/70 bg-page/75 px-5 py-4 sm:grid-cols-2 sm:px-6 font-body text-sm">
          <div className="space-y-1.5">
            <p className="font-heading text-lg font-bold uppercase tracking-wide text-forest">
              Thông tin sân
            </p>
            <p className="text-ink-muted">
              Sân bóng: <strong className="font-semibold text-forest">{field.name}</strong>
            </p>
            <p className="text-ink-muted">
              Sân con:{" "}
              <strong className="font-semibold text-forest">
                {selectedBooking.subField.name} ({selectedBooking.subField.type})
              </strong>
            </p>
            <p className="flex flex-wrap items-center gap-1.5 text-ink-muted">
              <span>Thời gian:</span>
              <strong className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-forest">
                <span>{formatWeekdayAndDate(selectedDate)}</span>
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                />
                <span>
                  {selectedBooking.slot.startTime} – {selectedBooking.slot.endTime}
                </span>
              </strong>
            </p>
            <p className="text-ink-muted">
              Tổng tiền:{" "}
              <strong className="font-semibold text-forest">
                {formatCurrencyVnd(bookingOrder.totalAmount)}
              </strong>
            </p>
          </div>

          <div className="space-y-1.5 border-t border-light-green/70 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <p className="font-heading text-lg font-bold uppercase tracking-wide text-forest">
              Thông tin người đặt
            </p>
            <p className="text-ink-muted">
              Họ và tên:{" "}
              <strong className="font-semibold text-forest">{contactInfo.fullName}</strong>
            </p>
            <p className="text-ink-muted">
              Số điện thoại:{" "}
              <strong className="font-semibold text-forest">{contactInfo.phone}</strong>
            </p>
            {contactInfo.email && (
              <p className="text-ink-muted">
                Email: <strong className="font-semibold text-forest">{contactInfo.email}</strong>
              </p>
            )}
            <p className="text-ink-muted">
              Ghi chú:{" "}
              <strong
                className={
                  contactInfo.note ? "font-semibold text-forest" : "font-normal text-ink-muted"
                }
              >
                {contactInfo.note || "Không có ghi chú"}
              </strong>
            </p>
          </div>
        </div>
      )}

      {/* 2.2. Danh sách radio phương thức thanh toán + khung QR (nếu chọn QR) */}
      <div className="space-y-4 p-5 sm:p-6">
        <div role="radiogroup" aria-label="Phương thức thanh toán" className="space-y-3">
          {paymentOptions.map((option) => {
            const isSelected = option.id === activeOption.id;

            return (
              <label
                key={option.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition-all cursor-pointer ${
                  isSelected
                    ? "border-emerald bg-pale-green/45 ring-1 ring-emerald/25"
                    : "border-light-green bg-white hover:border-soft-green"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.id}
                    checked={isSelected}
                    onChange={() => handleSelectMethod(option.id)}
                    className="size-4 shrink-0 accent-emerald cursor-pointer"
                  />
                  <div>
                    <span className="block font-body text-sm font-bold text-forest">
                      {option.title}
                    </span>
                    <span className="mt-0.5 block font-body text-xs text-ink-muted">
                      {option.description}
                    </span>
                  </div>
                </div>

                {option.amountLabel && (
                  <span className="shrink-0 font-heading text-lg font-bold text-emerald whitespace-nowrap">
                    {option.amountLabel}
                  </span>
                )}
              </label>
            );
          })}
        </div>

        {/* Bung trực tiếp mã QR động ngay khi chọn cọc hoặc trả toàn bộ qua QR */}
        {isQrMethod && (
          <QrPaymentBox
            bookingCode={bookingOrder.bookingCode}
            amount={activeOption.amount}
          />
        )}

        {/* Cảnh báo khi hệ thống kiểm tra chưa nhận được tiền */}
        {verifyError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 font-body text-xs font-semibold text-amber-900"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <span>{verifyError}</span>
          </div>
        )}
      </div>

      {/* 2.3. Thanh nút hành động chính */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-light-green/70 bg-page/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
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
              <span>Đang kiểm tra giao dịch...</span>
            </>
          ) : (
            <>
              <span>Hoàn tất</span>
              <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </div>

      {/* 2.4. Thanh giả lập test (chỉ dùng cho bản mock; xóa khi nối Backend thật) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-light-green bg-page px-5 py-2.5 sm:px-6 font-body text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <FlaskConical size={13} className="text-emerald" />
          Công cụ test luồng (chế độ mock):
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {isQrMethod && (
            <button
              type="button"
              onClick={() =>
                setVerifyError(
                  "Chưa nhận được giao dịch, vui lòng đợi 5–10 giây hoặc kiểm tra lại app ngân hàng."
                )
              }
              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 transition-colors hover:bg-amber-100 cursor-pointer"
            >
              Giả lập chưa nhận tiền
            </button>
          )}
          <button
            type="button"
            onClick={() => setSecondsLeft(0)}
            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 font-semibold text-red-700 transition-colors hover:bg-red-100 cursor-pointer"
          >
            Giả lập hết 3 phút
          </button>
        </div>
      </div>

      {/* 2.5. Hộp thoại xác nhận khi người dùng bấm Hủy thanh toán */}
      {isCancelModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-emerald/55 p-4 backdrop-blur-xs"
          onClick={() => setIsCancelModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-light-green bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
                <AlertCircle size={22} />
              </span>
              <div>
                <h2
                  id="cancel-payment-title"
                  className="font-heading text-xl font-bold uppercase tracking-wide text-forest"
                >
                  Xác nhận hủy thanh toán
                </h2>
                <p className="mt-1.5 font-body text-sm leading-relaxed text-ink-muted">
                  Đơn <strong className="text-forest">{bookingOrder.bookingCode}</strong> sẽ bị hủy. Bạn có chắc muốn hủy không?
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setIsCancelModalOpen(false)}>
                Tiếp tục thanh toán
              </Button>
              <Button variant="danger" onClick={onCancelHold}>
                Xác nhận hủy
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
