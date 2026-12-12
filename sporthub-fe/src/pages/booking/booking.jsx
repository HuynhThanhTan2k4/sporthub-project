import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CalendarX2 } from "lucide-react";
import Breadcrumb from "../../components/ui/breadcrumb";
import { useAuth } from "../../hooks/use-auth";
import BookingStepper from "./components/booking-stepper";
import BookingSummaryCard from "./components/booking-summary-card";
import StepContactInfo from "./components/step-contact-info";
import StepReviewSummary from "./components/step-review-summary";
import StepPaymentCheckout from "./components/step-payment-checkout";
import StepBookingSuccess from "./components/step-booking-success";
import Button from "../../components/ui/button";

const BOOKING_DRAFT_KEY = "sporthub_booking_draft";
const HOLD_DURATION_MS = 180 * 1000;

function createMockBookingOrder(selectedDate, selectedBooking) {
  const compactDate = selectedDate.replace(/-/g, "");
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  return {
    bookingCode: `SPH-${compactDate}-${randomDigits}`,
    status: "PENDING",
    paymentStatus: "UNPAID",
    expiresAt: Date.now() + HOLD_DURATION_MS,
    totalAmount: selectedBooking.price,
    depositAmount: Math.round((selectedBooking.price * 0.3) / 1000) * 1000,
  };
}

function loadSavedBookingDraft() {
  try {
    const raw = sessionStorage.getItem(BOOKING_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.field && parsed?.selectedDate && parsed?.selectedBooking) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

// ===== TRANG QUY TRÌNH ĐẶT SÂN (/booking — BƯỚC 2 ĐẾN BƯỚC 5) =====
export default function BookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Lấy dữ liệu ca đã chọn ở Bước 1 (ưu tiên location.state, dự phòng sessionStorage khi F5)
  const [draft] = useState(() => {
    const fromState = location.state;
    if (fromState?.field && fromState?.selectedDate && fromState?.selectedBooking) {
      return fromState;
    }
    return loadSavedBookingDraft();
  });

  const [currentStep, setCurrentStep] = useState(2);
  const [bookingOrder, setBookingOrder] = useState(null);
  const [contactDraft, setContactDraft] = useState({
    fullName: null,
    phone: null,
    email: null,
    note: "",
  });

  // Suy diễn trực tiếp khi render: ưu tiên nội dung người dùng nhập, nếu chưa sửa thì lấy từ tài khoản
  const contactInfo = {
    fullName: contactDraft.fullName ?? user?.fullName ?? "",
    phone: contactDraft.phone ?? user?.phone ?? "",
    email: contactDraft.email ?? user?.email ?? "",
    note: contactDraft.note,
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  // Trường hợp vào thẳng /booking khi chưa chọn ca ở Bước 1
  if (!draft) {
    return (
      <div className="min-h-[70vh] bg-pale-green pt-28 pb-16 px-4">
        <div className="mx-auto max-w-lg rounded-2xl border border-light-green bg-white p-8 text-center shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-light-green bg-pale-green text-emerald">
            <CalendarX2 size={26} />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold uppercase text-forest">
            Chưa có khung giờ đặt sân
          </h1>
          <p className="mt-2 font-body text-sm text-ink-muted">
            Vui lòng chọn cụm sân và khung giờ thi đấu trước khi tiến hành nhập thông tin đặt sân.
          </p>
          <Button to="/fields" className="mt-6">
            Tìm sân bóng ngay
          </Button>
        </div>
      </div>
    );
  }

  const { field, selectedDate, selectedBooking } = draft;

  const handleBackToField = () => {
    navigate(`/fields/${field.id}?date=${selectedDate}`, { state: { field } });
  };

  const handleContactContinue = (cleanContact) => {
    setContactDraft(cleanContact);
    setCurrentStep(3);
  };

  // Khi xác nhận ở Bước 3 -> tạo đơn PENDING mock & bắt đầu đếm ngược 3 phút ở Bước 4
  const handleConfirmReview = () => {
    setBookingOrder(createMockBookingOrder(selectedDate, selectedBooking));
    setCurrentStep(4);
  };

  // Khi hoàn tất Bước 4 (Đặt sân trả sau hoặc đã đối soát QR) -> sang Bước 5
  const handleCompletePayment = ({ paymentMethod, paymentStatus, paidAmount }) => {
    setBookingOrder((prev) =>
      prev
        ? {
            ...prev,
            status: "CONFIRMED",
            paymentMethod,
            paymentStatus,
            paidAmount,
            confirmedAt: new Date().toISOString(),
          }
        : prev
    );
    try {
      sessionStorage.removeItem(BOOKING_DRAFT_KEY);
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
    setCurrentStep(5);
  };

  return (
    <div className="min-h-screen bg-pale-green text-ink">
      {/* ===== 1. HEADER GỌN + BREADCRUMB + THANH TIẾN TRÌNH 5 BƯỚC ===== */}
      <section
        aria-label="Tiến trình đặt sân"
        className="relative z-20 pt-24 pb-7 sm:pb-8 bg-linear-to-br from-forest to-emerald shadow-[0_8px_24px_rgba(14,36,31,0.14)]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Breadcrumb
            items={[
              { label: "Trang chủ", to: "/home" },
              { label: "Tìm kiếm sân bóng", to: "/fields" },
              { label: field.name, to: `/fields/${field.id}?date=${selectedDate}` },
              { label: "Đặt sân" },
            ]}
          />

          <BookingStepper
            currentStep={currentStep}
            onSelectStep={setCurrentStep}
            onBackToField={handleBackToField}
          />
        </div>
      </section>

      {/* ===== 2. NỘI DUNG CHÍNH (2 CỘT Ở BƯỚC 2; 1 CỘT Ở BƯỚC 3, 4 & 5) ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {currentStep === 2 && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Cột trái: Form nhập thông tin */}
            <div className="lg:col-span-8">
              <StepContactInfo
                contactInfo={contactInfo}
                onChangeContact={setContactDraft}
                onBack={handleBackToField}
                onContinue={handleContactContinue}
              />
            </div>

            {/* Cột phải: Thẻ tóm tắt sân đã chọn */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <BookingSummaryCard
                field={field}
                selectedDate={selectedDate}
                selectedBooking={selectedBooking}
                canChangeSlot
                onBackToField={handleBackToField}
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <StepReviewSummary
            field={field}
            selectedDate={selectedDate}
            selectedBooking={selectedBooking}
            contactInfo={contactInfo}
            onEditField={handleBackToField}
            onEditContact={() => setCurrentStep(2)}
            onConfirm={handleConfirmReview}
          />
        )}

        {currentStep === 4 && bookingOrder && (
          <div className="mx-auto max-w-2xl">
            <StepPaymentCheckout
              field={field}
              selectedDate={selectedDate}
              selectedBooking={selectedBooking}
              contactInfo={contactInfo}
              bookingOrder={bookingOrder}
              isPeakHour={selectedBooking.slot.isPeakHour}
              onCancelHold={handleBackToField}
              onCompletePayment={handleCompletePayment}
            />
          </div>
        )}

        {currentStep === 5 && bookingOrder && (
          <StepBookingSuccess
            field={field}
            selectedDate={selectedDate}
            selectedBooking={selectedBooking}
            contactInfo={contactInfo}
            bookingOrder={bookingOrder}
          />
        )}
      </section>
    </div>
  );
}
