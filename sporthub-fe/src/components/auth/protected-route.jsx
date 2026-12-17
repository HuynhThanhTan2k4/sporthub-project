import { Link } from "react-router-dom";
import { Lock, ShieldAlert, ArrowLeft } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isLoading, openAuthModal } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#f4f7f5]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-emerald-200 border-t-emerald-700 animate-spin" />
          <p className="text-sm font-medium text-emerald-900/70">Đang xác thực phiên đăng nhập...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#f4f7f5] px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-emerald-100 shadow-lg p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#0f291e] mb-2">Vui lòng đăng nhập</h2>
          <p className="text-sm text-[#4a6357] mb-6">
            Bạn cần đăng nhập tài khoản SportHub để truy cập khu vực này.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => openAuthModal?.("login")}
              className="px-5 py-2.5 rounded-xl bg-[#0f4c3a] text-white font-semibold text-sm hover:bg-[#0b3b2d] transition cursor-pointer"
            >
              Đăng nhập ngay
            </button>
            <Link
              to="/home"
              className="px-5 py-2.5 rounded-xl border border-emerald-200 text-emerald-900 font-semibold text-sm hover:bg-emerald-50 transition inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles?.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#f4f7f5] px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-rose-100 shadow-lg p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#0f291e] mb-2">Không có quyền truy cập</h2>
          <p className="text-sm text-[#4a6357] mb-6">
            Tài khoản của bạn ({user.role}) không được cấp quyền vào khu vực này.
          </p>
          <Link
            to="/home"
            className="px-5 py-2.5 rounded-xl bg-[#0f4c3a] text-white font-semibold text-sm hover:bg-[#0b3b2d] transition inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
