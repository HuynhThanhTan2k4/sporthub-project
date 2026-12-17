import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import Button from "../ui/button";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isLoading, openAuthModal } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[75vh] pt-28 pb-16 flex items-center justify-center bg-page px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-border-subtle border-t-accent animate-spin" />
          <p className="text-sm font-medium text-ink-muted">Đang xác thực phiên đăng nhập...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] pt-28 pb-16 flex items-center justify-center bg-page px-4">
        <div className="max-w-md w-full bg-surface rounded-2xl border border-border-subtle shadow-lg p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-muted border border-border-subtle text-accent flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading mb-2">
            Vui lòng đăng nhập
          </h2>
          <p className="text-sm text-ink-muted mb-6">
            Bạn cần đăng nhập tài khoản SportHub để truy cập khu vực này.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => openAuthModal?.("login")}>Đăng nhập ngay</Button>
            <Button variant="secondary" to="/home">
              <ArrowLeft className="w-4 h-4" />
              Về trang chủ
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles?.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[75vh] pt-28 pb-16 flex items-center justify-center bg-page px-4">
        <div className="max-w-md w-full bg-surface rounded-2xl border border-rose-500/30 shadow-lg p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading mb-2">
            Không có quyền truy cập
          </h2>
          <p className="text-sm text-ink-muted mb-6">
            Tài khoản của bạn ({user.role}) không được cấp quyền vào khu vực này.
          </p>
          <Button to="/home">
            <ArrowLeft className="w-4 h-4" />
            Quay lại trang chủ
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
