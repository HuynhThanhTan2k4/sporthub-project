import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CalendarX2 } from "lucide-react";
import Breadcrumb from "../../components/ui/breadcrumb";
import { useAuth } from "../../hooks/use-auth";
import { holdBooking } from "../../services/booking-api";
import BookingStepper from "./components/booking-stepper";
import BookingSummaryCard from "./components/booking-summary-card";
import StepContactInfo from "./components/step-contact-info";
import StepReviewSummary from "./components/step-review-summary";
import StepPaymentCheckout from "./components/step-payment-checkout";
import StepBookingSuccess from "./components/step-booking-success";
import Button from "../../components/ui/button";

const BOOKING_DRAFT_KEY = "sporthub_booking_draft";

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

export default function BookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [draft] = useState(() => {
    const fromState = location.state;
    if (fromState?.field && fromState?.selectedDate && fromState?.selectedBooking) {
      return fromState;
    }
    return loadSavedBookingDraft();
  });

  const [currentStep, setCurrentStep] = useState(2);
  const [bookingOrder, setBookingOrder] = useState(null);
  const [isHolding, setIsHolding] = useState(false);
  const [holdError, setHoldError] = useState("");
  const [contactDraft, setContactDraft] = useState({
    fullName: null,
    phone: null,
    email: null,
    note: "",
  });

  const contactInfo = {
    fullName: contactDraft.fullName ?? user?.fullName ?? "",
    phone: contactDraft.phone ?? user?.phone ?? "",
    email: contactDraft.email ?? user?.email ?? "",
    note: contactDraft.note,
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  if (!draft) {
    return (
      <div className="min-h-[70vh] bg-page pt-28 pb-16 px-4">
        <div className="mx-auto max-w-lg rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-border-subtle bg-surface-muted text-accent">
            <CalendarX2 size={26} />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold uppercase text-heading">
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
    setHoldError("");
    setCurrentStep(3);
  };

  const handleConfirmReview = async () => {
    if (isHolding) return;
    setIsHolding(true);
    setHoldError("");
    try {
      const order = await holdBooking({
        subFieldId: selectedBooking.subField.id,
        pricingRuleId: selectedBooking.slot.id,
        bookingDate: selectedDate,
        customerName: contactInfo.fullName,
        customerPhone: contactInfo.phone,
        customerEmail: contactInfo.email || null,
        note: contactInfo.note || null,
      });

      setBookingOrder({
        ...order,
        expiresAtMs: order.expiresAt
          ? new Date(order.expiresAt).getTime()
          : Date.now() + 180 * 1000,
      });
      setCurrentStep(4);
    } catch (error) {
      setHoldError(error.message || "Không thể giữ chỗ khung giờ này. Vui lòng thử lại.");
    } finally {
      setIsHolding(false);
    }
  };

  const handleCompletePayment = (confirmedOrder) => {
    setBookingOrder((prev) => ({
      ...prev,
      ...confirmedOrder,
    }));
    try {
      sessionStorage.removeItem(BOOKING_DRAFT_KEY);
    } catch {
      // ignore storage errors
    }
    setCurrentStep(5);
  };

  return (
    <div className="min-h-screen bg-pale-green text-ink">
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

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {currentStep === 2 && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <StepContactInfo
                contactInfo={contactInfo}
                onChangeContact={setContactDraft}
                onBack={handleBackToField}
                onContinue={handleContactContinue}
              />
            </div>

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
            isSubmitting={isHolding}
            errorMessage={holdError}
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
