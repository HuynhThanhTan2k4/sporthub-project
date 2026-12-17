import { useEffect, useState } from "react";
import { X } from "lucide-react";
import LoginForm from "./login-form";
import RegisterForm from "./register-form";

export default function AuthModal({
  isOpen,
  onClose,
  defaultMode = "login",
}) {
  const [mode, setMode] = useState(defaultMode);
  const [suggestedAccount, setSuggestedAccount] = useState("");
  const [switchMessage, setSwitchMessage] = useState("");
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);

  // Điều chỉnh state khi prop isOpen thay đổi mà không gọi setState đồng bộ trong Effect (Chuẩn React 19)
  if (isOpen && !isMounted) {
    setIsMounted(true);
  }
  if (!isOpen && isAnimating) {
    setIsAnimating(false);
  }

  useEffect(() => {
    if (isOpen) {
      const frameId = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsAnimating(true));
      });

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        cancelAnimationFrame(frameId);
        document.body.style.overflow = previousOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else if (isMounted) {
      // Chờ hiệu ứng mờ dần 250ms hoàn tất rồi mới dọn dẹp DOM và reset form
      const timer = setTimeout(() => {
        setIsMounted(false);
        setMode(defaultMode);
        setSuggestedAccount("");
        setSwitchMessage("");
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isMounted, defaultMode, onClose]);

  if (!isMounted) return null;

  const isLoginMode = mode === "login";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tieu-de-modal-auth"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      {/* 1. Lớp nền mờ */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 bg-dark-emerald/65 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isAnimating ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 2. Hộp thoại chính */}
      <div
        className={`relative z-10 my-auto w-full max-w-lg overflow-hidden rounded-3xl bg-surface border border-border-subtle shadow-[0_24px_60px_rgba(14,36,31,0.3)] transition-all duration-300 ease-out ${
          isAnimating
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-3"
        }`}
      >
        {/* 2.1. Header Modal */}
        <div className="bg-emerald px-7 py-6 text-white">
          <div className="flex items-center justify-between">
            <span className="font-logo text-xl bg-linear-to-r from-gold to-champagne bg-clip-text text-transparent">
              SPORTHUB
            </span>

            <button
              type="button"
              aria-label="Đóng cửa sổ"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-light-green transition-colors hover:bg-white/20 hover:text-champagne cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <h2
            id="tieu-de-modal-auth"
            className="mt-3 font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white"
          >
            {isLoginMode ? "Đăng nhập tài khoản" : "Tạo tài khoản mới"}
          </h2>
          <p className="mt-1 font-body text-xs sm:text-sm text-light-green/90">
            {isLoginMode
              ? "Đăng nhập để đặt lịch sân nhanh và theo dõi trạng thái giữ chỗ."
              : "Tham gia cộng đồng đặt sân bóng đá trực tuyến tại TP.HCM."}
          </p>
        </div>

        {/* 2.2. Thân Modal */}
        <div className="p-7 sm:p-8">
          {isLoginMode ? (
            <LoginForm
              defaultAccount={suggestedAccount}
              defaultMessage={switchMessage}
              onSwitchToRegister={() => {
                setSwitchMessage("");
                setMode("register");
              }}
            />
          ) : (
            <RegisterForm
              onSwitchToLogin={(newUsername, newMessage) => {
                if (newUsername) setSuggestedAccount(newUsername);
                if (newMessage) setSwitchMessage(newMessage);
                setMode("login");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
