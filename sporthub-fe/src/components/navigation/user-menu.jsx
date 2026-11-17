import { useRef, useState } from "react";
import { useClickOutside } from "../../hooks/use-click-outside";
import {
  Bell,
  Building2,
  Calendar,
  ChevronDown,
  HelpCircle,
  Loader2,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";

// ===== 1. CÁC HÀM TIỆN ÍCH HỖ TRỢ HIỂN THỊ =====
function getInitials(fullName = "") {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "U";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function getRoleInfo(role) {
  if (role === "FIELD_OWNER") {
    return {
      label: "Chủ sân bóng",
      menuLabel: "Quản lý sân bóng",
      href: "/#quan-ly-san",
      MenuIcon: Building2,
    };
  }
  if (role === "ADMIN") {
    return {
      label: "Quản trị viên",
      menuLabel: "Trang quản trị",
      href: "/#quan-tri",
      MenuIcon: ShieldCheck,
    };
  }
  return {
    label: "Người chơi",
    menuLabel: "Lịch sử đặt sân",
    href: "/#lich-su-dat-san",
    MenuIcon: Calendar,
  };
}

// ===== 2. COMPONENT MENU NGƯỜI DÙNG & THÔNG BÁO =====
export default function UserMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuContainerRef = useRef(null);

  const closeMenu = () => setIsOpen(false);

  // Xử lý hiệu ứng đăng xuất 1000ms
  const handleLogout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    setTimeout(() => {
      closeMenu();
      onLogout();
      setIsLoggingOut(false);
    }, 1000);
  };

  // Tự động đóng dropdown khi nhấn Escape hoặc click/tap bên ngoài (chặn đóng khi đang đăng xuất)
  useClickOutside(menuContainerRef, closeMenu, isOpen && !isLoggingOut);

  const roleInfo = getRoleInfo(user?.role);
  const RoleIcon = roleInfo.MenuIcon;
  const displayName = user?.fullName || "Người dùng";

  return (
    <div className="flex items-center gap-2.5">
      {/* 2.1. Nút Chuông thông báo */}
      <button
        type="button"
        aria-label="Thông báo"
        className="relative flex size-9 items-center justify-center rounded-full bg-white/5 text-white/85 hover:bg-white/15 hover:text-champagne border border-white/10 transition-all cursor-pointer"
      >
        <Bell className="size-4" />
        <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-gold ring-2 ring-dark-emerald" />
      </button>

      {/* 2.2. Vòng tròn Avatar + Mũi tên + Dropdown (Mở/đóng bằng click hoặc chạm) */}
      <div ref={menuContainerRef} className="relative">
        <button
          type="button"
          aria-label="Menu tài khoản"
          aria-expanded={isOpen}
          onClick={() => {
            if (!isLoggingOut) setIsOpen((prev) => !prev);
          }}
          className="flex items-center gap-1.5 rounded-full p-1 pr-2.5 bg-white/5 hover:bg-white/15 border border-white/15 transition-all cursor-pointer"
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={displayName}
              className="size-7 rounded-full object-cover border border-champagne/40"
            />
          ) : (
            <div className="flex size-7 items-center justify-center rounded-full bg-emerald text-xs font-heading font-bold tracking-wider text-champagne border border-champagne/40">
              {getInitials(displayName)}
            </div>
          )}

          <ChevronDown
            className={`size-3.5 text-white/80 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-champagne" : ""
            }`}
          />
        </button>

        {/* Dropdown menu co giãn thông minh */}
        <div
          className={`absolute right-0 top-full mt-2 w-max min-w-[190px] max-w-[260px] z-50 transition-all duration-200 origin-top-right ${
            isOpen
              ? "opacity-100 scale-100 visible"
              : "opacity-0 scale-95 invisible pointer-events-none"
          }`}
        >
          <div className="overflow-hidden rounded-2xl bg-pale-green border border-emerald/25 shadow-[0_16px_40px_rgba(14,36,31,0.28)] divide-y divide-emerald/15">
            {/* Dòng 1: Header Tên người dùng (font heading, chữ màu xanh) + Vai trò */}
            <div className="px-4 py-3 bg-mint/45">
              <p
                title={displayName}
                className="font-heading text-base font-bold uppercase tracking-wide text-forest truncate"
              >
                {displayName}
              </p>
              <p
                title={user.username ? `@${user.username}` : ""}
                className="font-body text-xs font-medium text-emerald mt-0.5 truncate"
              >
                {roleInfo.label}
                {user.username ? ` • @${user.username}` : ""}
              </p>
            </div>

            {/* Dòng 2-4: Các liên kết điều hướng chính */}
            <div className="p-1.5 space-y-0.5 font-body text-xs font-semibold text-ink whitespace-nowrap">
              <a
                href="/#thong-tin-tai-khoan"
                onClick={closeMenu}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-mint/60 hover:text-forest transition-colors"
              >
                <User className="size-4 text-emerald shrink-0" />
                <span>Thông tin tài khoản</span>
              </a>

              <a
                href={roleInfo.href}
                onClick={closeMenu}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-mint/60 hover:text-forest transition-colors"
              >
                <RoleIcon className="size-4 text-emerald shrink-0" />
                <span>{roleInfo.menuLabel}</span>
              </a>

              <a
                href="/#ho-tro"
                onClick={closeMenu}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-mint/60 hover:text-forest transition-colors"
              >
                <HelpCircle className="size-4 text-emerald shrink-0" />
                <span>Hỗ trợ</span>
              </a>
            </div>

            {/* Dòng cuối: Đăng xuất có icon xoay 1000ms */}
            <div className="p-1.5 whitespace-nowrap">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className={`flex w-full items-center gap-2.5 px-3 py-2.5 rounded-xl font-body text-xs font-semibold text-red-600 transition-colors ${
                  isLoggingOut
                    ? "bg-red-50 cursor-not-allowed pointer-events-none"
                    : "hover:bg-red-50 cursor-pointer"
                }`}
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="size-4 shrink-0 animate-spin text-red-600" />
                    <span>Đang đăng xuất...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="size-4 shrink-0" />
                    <span>Đăng xuất</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
