import { Check } from "lucide-react";

// ===== 1. DANH SÁCH 5 BƯỚC ĐẶT SÂN THEO ĐẶC TẢ LUỒNG ĐẶT SÂN =====
const BOOKING_STEPS = [
  { number: 1, label: "Chọn sân" },
  { number: 2, label: "Thông tin" },
  { number: 3, label: "Xác nhận" },
  { number: 4, label: "Thanh toán" },
  { number: 5, label: "Hoàn tất" },
];

// ===== 2. THANH TIẾN TRÌNH 5 BƯỚC =====
export default function BookingStepper({
  currentStep,
  onSelectStep,
  onBackToField,
}) {
  // Khi đã sang Bước 4 (đang giữ chỗ 3 phút) hoặc Bước 5 (đã xong) không cho nhảy lùi trực tiếp trên stepper
  const canNavigateBack = currentStep < 4;

  const handleClickStep = (stepNumber) => {
    if (!canNavigateBack || stepNumber >= currentStep) return;
    if (stepNumber === 1) {
      onBackToField?.();
      return;
    }
    onSelectStep?.(stepNumber);
  };

  return (
    <nav aria-label="Tiến trình đặt sân" className="mt-7 sm:mt-8">
      <ol className="flex items-center justify-between gap-1 sm:gap-2">
        {BOOKING_STEPS.map((step, index) => {
          const isFinalSuccess = currentStep === 5 && step.number === 5;
          const isCompleted = step.number < currentStep || isFinalSuccess;
          const isCurrent = step.number === currentStep;
          const isClickable = canNavigateBack && step.number < currentStep;

          return (
            <li
              key={step.number}
              className="flex flex-1 items-center last:flex-none"
            >
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => handleClickStep(step.number)}
                aria-current={isCurrent ? "step" : undefined}
                className={`group flex items-center gap-2.5 text-left transition-opacity ${
                  isClickable ? "cursor-pointer hover:opacity-90" : "cursor-default"
                }`}
              >
                <span
                  className={`flex size-7 sm:size-8 shrink-0 items-center justify-center rounded-full font-heading text-sm sm:text-base font-bold transition-all ${
                    isFinalSuccess
                      ? "bg-champagne text-forest ring-4 ring-champagne/25"
                      : isCompleted
                        ? "bg-champagne text-forest"
                        : isCurrent
                          ? "bg-white text-forest ring-4 ring-white/20"
                          : "border border-white/25 bg-dark-emerald/40 text-light-green/70"
                  }`}
                >
                  {isCompleted ? <Check size={15} strokeWidth={3} /> : step.number}
                </span>

                <span
                  className={`${
                    isCurrent ? "inline" : "hidden sm:inline"
                  } font-heading text-sm sm:text-base font-bold uppercase tracking-wide whitespace-nowrap ${
                    isCurrent
                      ? "text-white"
                      : isCompleted
                        ? "text-light-green"
                        : "text-light-green/60"
                  }`}
                >
                  {step.label}
                </span>
              </button>

              {index < BOOKING_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`mx-2 sm:mx-3 h-0.5 flex-1 rounded-full transition-colors ${
                    isCompleted ? "bg-champagne/75" : "bg-white/15"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
