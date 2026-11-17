import { ArrowRight, ChevronRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import AuthModal from "../components/auth/auth-modal";
import UserMenu from "../components/navigation/user-menu";
import { useState } from "react";
import { useAuth } from "../contexts/auth-context";

const NAV_LINKS = [
  { to: "/home#trang-chu", label: "Trang chủ" },
  { to: "/home#huong-dan", label: "Hướng dẫn" },
  { to: "/home#danh-gia", label: "Đánh giá" },
  { to: "/home#lien-he", label: "Liên hệ" },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout, isAuthModalOpen, openAuthModal, closeAuthModal } = useAuth();

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="fixed top-0 left-0 right-0 pt-4 px-4 sm:px-6 z-40">
      {/* ===== 1. THANH ĐIỀU HƯỚNG CHÍNH (GIỮ NGUYÊN CHIỀU CAO 52PX MỌI MÀN HÌNH) ===== */}
      <div className="flex justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] items-center max-w-7xl mx-auto h-[52px] px-5 lg:px-6 bg-dark-emerald/90 backdrop-blur-md rounded-xl shadow-lg border border-white/15">
        {/* 1.1. Khối Logo */}
        <Link
          to="/home"
          onClick={closeMobileMenu}
          className="flex justify-start items-center gap-3 cursor-pointer"
        >
          <span className="font-logo text-2xl bg-linear-to-r from-gold to-champagne text-transparent bg-clip-text">
            SPORTHUB
          </span>
        </Link>

        {/* 1.2. Khối Menu giữa (Desktop) */}
        <div className="hidden lg:flex justify-center items-center gap-2 font-heading text-white text-base tracking-wide font-medium">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="px-4 py-1.5 rounded-lg hover:bg-white/10 hover:text-gold transition-all duration-300"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* 1.3. Khối Nút thao tác (Đăng nhập / Xin chào & Đăng xuất) */}
        <div className="flex justify-end items-center gap-2">
          {user ? (
            <UserMenu user={user} onLogout={logout} />
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="group flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-xl font-body font-bold text-[13px] tracking-wide text-forest cursor-pointer border border-champagne bg-champagne hover:bg-gold hover:border-gold transition-all duration-300 ease-out"
            >
              <span>Đăng nhập</span>
              <span className="relative w-3.5 h-3.5 overflow-hidden flex items-center justify-center">
                <ArrowRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 stroke-[2.5] absolute inset-0 transition-transform duration-300 ease-in-out group-hover:translate-x-[150%]"
                />
                <ArrowRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 stroke-[2.5] absolute inset-0 -translate-x-[150%] transition-transform duration-300 ease-in-out group-hover:translate-x-0"
                />
              </span>
            </button>
          )}

          {/* Nút mở/đóng menu trên Mobile */}
          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="menu-mobile"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="lg:hidden flex size-9 items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white hover:text-champagne transition-all duration-200 cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* ===== 2. MENU DROPDOWN MOBILE (HIỆU ỨNG MỞ MƯỢT BẰNG GRID) ===== */}
      <div
        id="menu-mobile"
        className={`lg:hidden max-w-7xl mx-auto grid transition-all duration-300 ease-out ${
          isMobileMenuOpen
            ? "grid-rows-[1fr] opacity-100 mt-2"
            : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-3 rounded-xl border border-white/15 bg-dark-emerald/95 backdrop-blur-xl shadow-xl grid grid-cols-1 sm:grid-cols-2 gap-2 font-heading text-lg font-medium text-white">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMobileMenu}
                className="group flex items-center justify-between px-4 h-11 rounded-lg bg-white/5 hover:bg-white/10 hover:text-champagne transition-all duration-200"
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-light-green/50 group-hover:text-champagne group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ===== 3. HỘP THOẠI XÁC THỰC ===== */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
      />
    </nav>
  );
}
