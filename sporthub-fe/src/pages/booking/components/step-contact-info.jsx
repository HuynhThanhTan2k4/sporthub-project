import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LogIn,
  Mail,
  MessageSquare,
  Phone,
  User,
} from "lucide-react";
import { useAuth } from "../../../hooks/use-auth";
import Button from "../../../components/ui/button";

// ===== 1. CẤU HÌNH VALIDATE & GỢI Ý GHI CHÚ NHANH =====
const VN_PHONE_REGEX = /^0[35789]\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const QUICK_NOTE_CHIPS = [
  "Mượn áo bib cho 2 đội",
  "Thuê thêm bóng đá",
  "Đặt thêm 1 thùng nước suối",
];

function validateContactForm(values) {
  const errors = {};
  const trimmedName = values.fullName.trim();
  const normalizedPhone = values.phone.replace(/\s+/g, "");
  const trimmedEmail = (values.email || "").trim();

  if (trimmedName.length < 2) {
    errors.fullName = "Vui lòng nhập họ và tên tối thiểu 2 ký tự.";
  }

  if (!normalizedPhone) {
    errors.phone = "Vui lòng nhập số điện thoại liên hệ.";
  } else if (!VN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone =
      "Số điện thoại chưa đúng định dạng Việt Nam (10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09).";
  }

  if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Địa chỉ email chưa đúng định dạng.";
  }

  return errors;
}

// ===== 2. Ô NHẬP LIỆU DÙNG CHUNG TRONG FORM BƯỚC 2 =====
function ContactField({ id, label, required = false, icon: Icon, error, ...inputProps }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-body text-xs font-bold text-heading">
        {label}{" "}
        {required ? (
          <span className="text-red-500">*</span>
        ) : (
          <span className="font-medium text-ink-muted">(không bắt buộc)</span>
        )}
      </label>

      <div className="relative">
        <Icon
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
        />
        <input
          id={id}
          className={`h-11 w-full rounded-xl border bg-surface pl-10 pr-3.5 font-body text-sm font-medium text-ink transition-colors placeholder:text-ink-muted/55 focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
              : "border-border-subtle hover:border-soft-green focus:border-accent focus:ring-accent/20"
          }`}
          {...inputProps}
        />
      </div>

      {error && (
        <p className="mt-1 font-body text-xs font-semibold text-red-600">{error}</p>
      )}
    </div>
  );
}

// ===== 3. BƯỚC 2: NHẬP THÔNG TIN ĐẶT SÂN =====
export default function StepContactInfo({
  contactInfo,
  onChangeContact,
  onBack,
  onContinue,
}) {
  const { user, openAuthModal } = useAuth();
  const [errors, setErrors] = useState({});

  const handleFieldChange = (fieldName, value) => {
    onChangeContact({ ...contactInfo, [fieldName]: value });
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  const handleAddQuickNote = (chipText) => {
    const currentNote = contactInfo.note.trim();
    if (currentNote.includes(chipText)) return;

    const nextNote = currentNote ? `${currentNote}, ${chipText}` : chipText;
    handleFieldChange("note", nextNote);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateContactForm(contactInfo);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onContinue({
      fullName: contactInfo.fullName.trim(),
      phone: contactInfo.phone.replace(/\s+/g, ""),
      email: (contactInfo.email || "").trim(),
      note: contactInfo.note.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_2px_8px_rgba(24,56,45,0.04)]"
    >
      {/* 3.1. Tiêu đề */}
      <div className="border-b border-border-subtle px-5 py-4 sm:px-6">
        <h1 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading">
          Nhập thông tin đặt sân
        </h1>
        <p className="mt-1 font-body text-sm text-ink-muted">
          Số điện thoại dùng để chủ sân liên hệ nhận sân và tra cứu mã đơn đặt.
        </p>
      </div>

      {/* 3.2. Trạng thái tài khoản */}
      <div className="border-b border-light-green/70 bg-page/75 px-5 py-3 sm:px-6">
        {user ? (
          <div className="flex flex-wrap items-center gap-2 font-body text-xs font-medium text-forest">
            <CheckCircle2 size={15} className="shrink-0 text-emerald" />
            <span>
              Đã tự điền từ tài khoản <strong className="text-forest">{user.fullName}</strong>.
              Bạn vẫn có thể chỉnh sửa nếu đặt hộ bạn bè.
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 font-body text-xs text-ink-muted">
            <span>Đã có tài khoản SPORTHUB? Đăng nhập để tự điền nhanh thông tin.</span>
            <button
              type="button"
              onClick={openAuthModal}
              className="group inline-flex items-center gap-1.5 font-bold text-emerald transition-colors hover:text-forest cursor-pointer"
            >
              <LogIn size={14} />
              <span className="group-hover:underline underline-offset-2">Đăng nhập</span>
            </button>
          </div>
        )}
      </div>

      {/* 3.3. Các trường nhập liệu */}
      <div className="space-y-5 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <ContactField
            id="booking-full-name"
            name="fullName"
            type="text"
            label="Họ và tên người đặt"
            required
            icon={User}
            autoComplete="name"
            placeholder="Ví dụ: Nguyễn Văn Nam"
            value={contactInfo.fullName}
            onChange={(e) => handleFieldChange("fullName", e.target.value)}
            error={errors.fullName}
          />

          <ContactField
            id="booking-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            label="Số điện thoại liên hệ"
            required
            icon={Phone}
            autoComplete="tel"
            placeholder="Ví dụ: 0901234567"
            value={contactInfo.phone}
            onChange={(e) => handleFieldChange("phone", e.target.value)}
            error={errors.phone}
          />
        </div>

        <ContactField
          id="booking-email"
          name="email"
          type="email"
          label="Email nhận thông tin đặt sân"
          icon={Mail}
          autoComplete="email"
          placeholder="Ví dụ: nam.nguyen@gmail.com"
          value={contactInfo.email || ""}
          onChange={(e) => handleFieldChange("email", e.target.value)}
          error={errors.email}
        />

        {/* Ghi chú bổ sung */}
        <div>
          <label
            htmlFor="booking-note"
            className="mb-1.5 block font-body text-xs font-bold text-forest"
          >
            Ghi chú cho chủ sân{" "}
            <span className="font-medium text-ink-muted">(không bắt buộc)</span>
          </label>
          <div className="relative">
            <MessageSquare
              size={16}
              className="pointer-events-none absolute left-3.5 top-3.5 text-ink-muted"
            />
            <textarea
              id="booking-note"
              name="note"
              rows={3}
              maxLength={250}
              placeholder="Ví dụ: Mượn áo bib, thuê bóng, đến sớm 10 phút..."
              value={contactInfo.note}
              onChange={(e) => handleFieldChange("note", e.target.value)}
              className="w-full resize-none rounded-xl border border-light-green bg-white py-2.5 pl-10 pr-3.5 font-body text-sm font-medium text-ink transition-colors placeholder:text-ink-muted/55 hover:border-soft-green focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/20"
            />
          </div>

          {/* Gợi ý điền nhanh ghi chú */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="font-body text-xs font-semibold text-ink-muted">
              Chọn nhanh:
            </span>
            {QUICK_NOTE_CHIPS.map((chip) => {
              const isAdded = contactInfo.note.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAddQuickNote(chip)}
                  disabled={isAdded}
                  className={`rounded-lg border px-2.5 py-1 font-body text-xs font-medium transition-colors ${
                    isAdded
                      ? "border-emerald/25 bg-pale-green text-emerald cursor-default"
                      : "border-light-green bg-page text-ink-muted hover:border-emerald hover:text-forest cursor-pointer"
                  }`}
                >
                  + {chip}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3.4. Thanh nút điều hướng */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-light-green/70 bg-page/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>Quay lại</span>
        </Button>

        <Button type="submit">
          <span>Tiếp tục</span>
          <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
    </form>
  );
}
