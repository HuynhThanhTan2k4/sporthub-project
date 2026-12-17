import { Link } from "react-router-dom";
import Button from "../components/ui/button";
import footerLogo from "../assets/footer.svg";

// ===== 1. DỮ LIỆU CÁC CỘT LIÊN KẾT =====
const CURRENT_YEAR = new Date().getFullYear();

const NAV_LINKS = [
  { label: "Trang chủ", to: "/home#trang-chu" },
  { label: "Hướng dẫn", to: "/home#huong-dan" },
  { label: "Đánh giá", to: "/home#danh-gia" },
  { label: "Liên hệ", to: "/home#lien-he" },
];

import { useState } from "react";
import { subscribeNewsletter } from "../services/engagement-api";

const FEATURE_LINKS = [
  { label: "Tìm sân gần bạn", href: "/fields" },
  { label: "Đặt sân theo khung giờ", href: "/account/bookings" },
  { label: "Quản lý sân", href: "/owner" },
  { label: "Thống kê doanh thu", href: "/admin" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "Instagram", href: "https://www.instagram.com/babygoat_sport/" },
  { label: "TikTok", href: "https://www.tiktok.com/" },
];

// ===== 2. COMPONENT CỘT LIÊN KẾT =====
function FooterLinkColumn({ title, items, isExternal = false }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="font-heading text-base font-semibold tracking-wide text-light-green">
        {title}
      </div>
      <div className="flex flex-col gap-3">
        {items.map((item) =>
          item.to ? (
            <Link
              key={item.label}
              to={item.to}
              className="w-fit font-body text-[15px] leading-6 text-white hover:text-champagne transition-colors duration-300"
            >
              {item.label}
            </Link>
          ) : (
            <a
              key={item.label}
              href={item.href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="w-fit font-body text-[15px] leading-6 text-white hover:text-champagne transition-colors duration-300"
            >
              {item.label}
            </a>
          )
        )}
      </div>
    </div>
  );
}

// ===== 3. COMPONENT CHÂN TRANG =====
export default function Footer() {
  const [newsletterMsg, setNewsletterMsg] = useState(null);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const emailInput = form.querySelector('input[type="email"], input');
    const email = emailInput?.value?.trim();
    if (!email) {
      setNewsletterMsg({ type: "error", text: "Vui lòng nhập email hợp lệ." });
      return;
    }
    try {
      await subscribeNewsletter(email);
      setNewsletterMsg({ type: "success", text: "Đăng ký nhận tin thành công!" });
      if (emailInput) emailInput.value = "";
    } catch (err) {
      setNewsletterMsg({ type: "error", text: err?.message || "Đăng ký thất bại." });
    }
  };

  return (
    <footer className="w-full overflow-hidden bg-dark-emerald border-t border-white/10">
      {/* 3.1. Khối trên: Các cột menu & Đăng ký nhận tin */}
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        <div className="flex flex-col xl:flex-row justify-between gap-16">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 md:gap-20">
            <FooterLinkColumn title="Điều hướng" items={NAV_LINKS} />
            <FooterLinkColumn title="Tính năng" items={FEATURE_LINKS} />
            <FooterLinkColumn title="Mạng xã hội" items={SOCIAL_LINKS} isExternal />
          </div>

          <div className="w-full xl:max-w-md flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h3 className="font-heading text-3xl md:text-4xl font-semibold uppercase tracking-wide text-white leading-tight">
                Không bỏ lỡ{" "}
                <span className="text-champagne">sân trống</span> nào
              </h3>
              <p className="font-body text-sm text-light-green leading-relaxed">
                Nhận thông báo về sân mới, khung giờ trống và ưu đãi đặt sân mỗi
                tuần.
              </p>
            </div>

            {newsletterMsg && (
              <p
                className={`text-xs font-medium ${
                  newsletterMsg.type === "success" ? "text-champagne" : "text-rose-300"
                }`}
              >
                {newsletterMsg.text}
              </p>
            )}

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex items-center gap-2 p-1 rounded-xl bg-white/5 border border-white/10 focus-within:border-champagne/60 transition-colors duration-300"
            >
              <input
                type="email"
                id="newsletter-email"
                name="email"
                autoComplete="email"
                required
                placeholder="Nhập email của bạn"
                className="flex-1 min-w-0 bg-transparent px-3 py-1.5 font-body text-sm text-white placeholder:text-light-green/60 outline-none"
              />
              <Button
                variant="gold"
                size="xs"
                type="submit"
                className="px-4"
              >
                Đăng ký
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* 3.2. Đường kẻ ngang có logo ở giữa */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-x-0 top-1/2 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
          <div className="relative px-5 bg-dark-emerald">
            <img src={footerLogo} alt="Logo SPORTHUB" className="w-12 h-12" />
          </div>
        </div>
      </div>

      {/* 3.3. Dòng bản quyền */}
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-6 flex flex-col sm:flex-row justify-between items-center gap-3 font-body text-xs text-light-green">
        <p>© {CURRENT_YEAR} SPORTHUB.</p>
        <div className="flex items-center gap-6">
          <a
            href="#"
            className="hover:text-champagne transition-colors duration-300"
          >
            Chính sách bảo mật
          </a>
          <a
            href="#"
            className="hover:text-champagne transition-colors duration-300"
          >
            Điều khoản sử dụng
          </a>
        </div>
      </div>

      {/* 3.4. Chữ chìm khổng lồ */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none w-full"
      >
        <div className="max-w-7xl mx-auto px-6 pt-10">
          <div className="w-full aspect-[1000/132] overflow-hidden">
            <svg viewBox="0 0 1000 220" className="block w-full h-auto">
              <text
                x="0"
                y="205"
                textLength="1000"
                lengthAdjust="spacingAndGlyphs"
                fontSize="250"
                fill="white"
                opacity="0.06"
                className="font-logo"
              >
                SPORTHUB
              </text>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}
