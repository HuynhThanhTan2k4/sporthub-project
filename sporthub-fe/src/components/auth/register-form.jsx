import { useState } from "react";
import { Users, Building2, ArrowRight, Loader2 } from "lucide-react";
import FormInput from "../ui/form-input";
import { registerUser } from "../../services/auth-api";

const ROLE_OPTIONS = [
  { key: "player", label: "Người chơi", Icon: Users, backendRole: "PLAYER" },
  { key: "field-owner", label: "Chủ sân bóng", Icon: Building2, backendRole: "FIELD_OWNER" },
];

export default function RegisterForm({ onSwitchToLogin }) {
  const [selectedRole, setSelectedRole] = useState("player");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", content: "" });
  const [fieldErrors, setFieldErrors] = useState({});

  // Hàm kiểm tra hợp lệ dữ liệu form trước khi gửi
  const validateForm = (data) => {
    const errors = {};

    // 1. Kiểm tra Họ và tên
    if (!data.fullName || data.fullName.trim().length < 2) {
      errors.fullName = "Họ và tên phải có ít nhất 2 ký tự.";
    }

    // 2. Kiểm tra Tên đăng nhập
    const username = data.username.trim();
    if (!username || username.length < 3 || username.length > 30) {
      errors.username = "Tên đăng nhập từ 3 đến 30 ký tự.";
    } else if (!/^[a-zA-Z0-9._]+$/.test(username)) {
      errors.username = "Tên đăng nhập không dấu, chỉ gồm chữ cái, số, (.) và (_).";
    }

    // 3. Kiểm tra Số điện thoại Việt Nam 10 số (đầu 03, 05, 07, 08, 09)
    const phone = data.phone.trim();
    if (!phone || !/^0[35789][0-9]{8}$/.test(phone)) {
      errors.phone = "Số điện thoại không hợp lệ (gồm 10 số, ví dụ: 0833644646).";
    }

    // 4. Kiểm tra Mật khẩu
    if (!data.password || data.password.length < 6) {
      errors.password = "Mật khẩu phải có ít nhất 6 ký tự.";
    }

    // 5. Kiểm tra Xác nhận mật khẩu
    if (data.password !== data.confirmPassword) {
      errors.confirmPassword = "Mật khẩu xác nhận không trùng khớp.";
    }

    return errors;
  };

  // Tự động xóa lỗi khi người dùng gõ lại vào ô
  const clearFieldError = (fieldName) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const form = new FormData(e.currentTarget);
    const backendRole =
      ROLE_OPTIONS.find((item) => item.key === selectedRole)?.backendRole || "PLAYER";

    const payload = {
      username: (form.get("username") || "").trim(),
      fullName: (form.get("fullName") || "").trim(),
      phone: (form.get("phone") || "").trim(),
      email: null,
      password: form.get("password") || "",
      confirmPassword: form.get("confirmPassword") || "",
      role: backendRole,
    };

    // Kiểm tra validate toàn diện ở Frontend
    const errors = validateForm(payload);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setFeedback({ type: "", content: "" });
    setIsSubmitting(true);

    try {
      await Promise.all([
        registerUser(payload),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);

      // Chuyển thẳng sang form Đăng nhập với thông điệp phù hợp theo vai trò
      const successMessage =
        payload.role === "FIELD_OWNER"
          ? "Đăng ký tài khoản Chủ sân thành công! Vui lòng chờ Ban quản trị phê duyệt trước khi đăng nhập."
          : "Đăng ký tài khoản thành công! Đăng nhập ngay...";

      onSwitchToLogin(payload.username, successMessage);
    } catch (error) {
      setFeedback({
        type: "error",
        content: error.message || "Đăng ký thất bại. Vui lòng thử lại.",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 1. Chọn vai trò tài khoản */}
      <div>
        <span className="block font-heading text-xs font-bold uppercase tracking-wider text-forest">
          Bạn đăng ký với vai trò
        </span>
        <div className="mt-2 grid grid-cols-2 gap-2.5 rounded-xl bg-mint/60 p-1.5 border border-emerald/25">
          {ROLE_OPTIONS.map(({ key, label, Icon }) => {
            const isSelected = selectedRole === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedRole(key)}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 font-heading text-sm sm:text-base font-bold tracking-wide transition-all cursor-pointer ${
                  isSelected
                    ? "bg-emerald text-white shadow-xs"
                    : "text-forest hover:bg-light-green/80"
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Họ và tên */}
      <FormInput
        id="dang-ky-ho-ten"
        name="fullName"
        label="Họ và tên"
        autoComplete="name"
        error={fieldErrors.fullName}
        onChange={() => clearFieldError("fullName")}
      />

      {/* 3. Tên đăng nhập */}
      <FormInput
        id="dang-ky-username"
        name="username"
        label="Tên đăng nhập (Username)"
        autoComplete="username"
        error={fieldErrors.username}
        onChange={() => clearFieldError("username")}
      />

      {/* 4. Số điện thoại */}
      <FormInput
        id="dang-ky-so-dien-thoai"
        name="phone"
        type="tel"
        label="Số điện thoại"
        autoComplete="tel"
        error={fieldErrors.phone}
        onChange={() => clearFieldError("phone")}
      />

      {/* 5. Mật khẩu */}
      <FormInput
        id="dang-ky-mat-khau"
        name="password"
        type="password"
        label="Mật khẩu"
        autoComplete="new-password"
        error={fieldErrors.password}
        onChange={() => clearFieldError("password")}
      />

      {/* 6. Xác nhận mật khẩu */}
      <FormInput
        id="dang-ky-xac-nhan-mat-khau"
        name="confirmPassword"
        type="password"
        label="Xác nhận mật khẩu"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
        onChange={() => clearFieldError("confirmPassword")}
      />

      {/* 7. Nút Tạo tài khoản */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald px-5 font-heading text-base font-bold uppercase tracking-wider text-white shadow-xs transition-colors duration-150 hover:bg-forest disabled:opacity-75 disabled:cursor-not-allowed disabled:pointer-events-none"
      >
        {isSubmitting ? (
          <Loader2 size={22} className="animate-spin text-white" />
        ) : (
          <>
            <span>Tạo tài khoản SPORTHUB</span>
            <ArrowRight
              size={17}
              className="text-champagne transition-transform duration-150 group-hover:translate-x-1"
            />
          </>
        )}
      </button>

      {/* 8. Thông báo kết quả từ Backend */}
      {feedback.content && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-center justify-center rounded-xl p-3 text-center font-body text-xs sm:text-sm font-semibold transition-all ${
            feedback.type === "error"
              ? "border border-red-500/30 bg-red-50 text-red-700"
              : "border border-emerald/35 bg-mint/50 text-forest"
          }`}
        >
          <span className="whitespace-pre-line leading-relaxed">
            {feedback.content.replace(/([.!?])\s+/g, "$1\n")}
          </span>
        </div>
      )}

      {/* 9. Chuyển sang Đăng nhập */}
      <div className="pt-1 text-center">
        <p className="font-body text-xs text-ink-muted">
          Đã có tài khoản?{" "}
          <button
            type="button"
            onClick={() => onSwitchToLogin()}
            className="font-semibold text-emerald hover:text-forest underline-offset-4 hover:underline cursor-pointer"
          >
            Đăng nhập ngay
          </button>
        </p>
      </div>
    </form>
  );
}
