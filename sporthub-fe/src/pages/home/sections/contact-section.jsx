import { useState } from "react";
import { Phone, Mail, Users, Building2, Send, CheckCircle2 } from "lucide-react";
import Button from "../../../components/ui/button";

// ===== 1. CẤU HÌNH THEO VAI TRÒ NGƯỜI GỬI =====
const CONTACT_ROLE_CONFIG = {
  player: {
    label: "Người chơi",
    shortDescription: "Hỗ trợ tìm sân, giải đáp lịch đặt hoặc phản hồi dịch vụ",
    messagePlaceholder:
      "Ví dụ: Mình cần tìm sân 7 người tại Phường Tân Thuận vào tối thứ 5 hàng tuần...",
    submitLabel: "Gửi yêu cầu hỗ trợ",
    Icon: Users,
  },
  "field-owner": {
    label: "Chủ sân hợp tác",
    shortDescription:
      "Đăng ký đưa cụm sân lên nền tảng quản lý lịch & nhận đơn trực tuyến",
    messagePlaceholder:
      "Ví dụ: Cụm sân của tôi tại Phường Bình Thạnh gồm 4 sân 5 người, muốn tìm hiểu hợp tác...",
    submitLabel: "Đăng ký hợp tác chủ sân",
    Icon: Building2,
  },
};

// ===== 2. COMPONENT SECTION 6: KẾT NỐI & HỢP TÁC =====
import { submitContactInquiry } from "../../../services/engagement-api";

export default function ContactSection() {
  const [selectedRole, setSelectedRole] = useState("player");
  const roleInfo = CONTACT_ROLE_CONFIG[selectedRole];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fullName = form.querySelector("#ho-ten-lien-he")?.value?.trim() || "";
    const phone = form.querySelector("#so-dien-thoai-lien-he")?.value?.trim() || "";
    const message = form.querySelector("#noi-dung-lien-he")?.value?.trim() || "";
    if (!fullName || !phone || !message) return;
    try {
      await submitContactInquiry({
        senderRole: selectedRole === "field-owner" ? "FIELD_OWNER" : "PLAYER",
        fullName,
        phone,
        message,
      });
      form.reset();
    } catch {
      // handled silently if offline
    }
  };

  return (
    <section
      id="lien-he"
      aria-labelledby="tieu-de-ket-noi"
      className="border-t border-border-subtle bg-mint py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-[0_12px_32px_rgba(14,36,31,0.08)] lg:grid lg:grid-cols-12">
          {/* ===== 2.1. CỘT TRÁI (5 CỘT): THÔNG TIN KẾT NỐI & ĐỐI TÁC ===== */}
          <div className="relative flex flex-col justify-between bg-linear-to-br from-forest to-dark-emerald p-8 sm:p-10 lg:col-span-5 text-white overflow-hidden">
            {/* Họa tiết góc sân bóng chìm trang trí (thay cho chấm mờ AI) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              fill="none"
              className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 text-white/5"
            >
              <rect x="10" y="10" width="180" height="180" rx="12" stroke="currentColor" strokeWidth="4" />
              <circle cx="100" cy="100" r="45" stroke="currentColor" strokeWidth="4" />
              <line x1="100" y1="10" x2="100" y2="190" stroke="currentColor" strokeWidth="4" />
            </svg>

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-white/5 px-3.5 py-1 font-body text-xs font-semibold uppercase tracking-wider text-champagne">
                Hỗ trợ & Hợp tác đối tác
              </span>

              <h2
                id="tieu-de-ket-noi"
                className="mt-4 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-wide leading-none"
              >
                Kết nối cùng <span className="text-champagne">SPORTHUB</span>
              </h2>

              <p className="mt-4 font-body text-sm text-light-green leading-relaxed">
                Bạn cần hỗ trợ tìm sân, giải đáp về lịch đặt hoặc là Chủ sân tại
                TP.HCM muốn quản lý lịch trống trực tuyến? Hãy để lại lời nhắn
                cho đội ngũ SPORTHUB.
              </p>

              {/* Quyền lợi tóm tắt */}
              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6 font-body text-xs sm:text-sm text-light-green">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 text-champagne" />
                  <span>Hỗ trợ người chơi tra cứu lịch trống nhanh chóng</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 text-champagne" />
                  <span>Cung cấp công cụ quản lý sân con & chống đặt trùng giờ</span>
                </li>
              </ul>
            </div>

            {/* Thông tin liên hệ trực tiếp */}
            <div className="relative z-10 mt-8 grid grid-cols-1 gap-3 pt-6 border-t border-white/10 sm:grid-cols-2 lg:grid-cols-1">
              <div className="flex items-center gap-3.5 rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-champagne/20 text-champagne">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="font-body text-xs uppercase tracking-wider text-soft-green">
                    Hotline hỗ trợ
                  </p>
                  <p className="font-body text-sm font-bold text-white">
                    028 3896 8641
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-champagne/20 text-champagne">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="font-body text-xs uppercase tracking-wider text-soft-green">
                    Email liên hệ
                  </p>
                  <p className="font-body text-sm font-bold text-white">
                    lienhe@sporthub.vn
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ===== 2.2. CỘT PHẢI (7 CỘT): BIỂU MẪU TƯƠNG TÁC THEO VAI TRÒ ===== */}
          <div className="p-8 sm:p-10 lg:col-span-7">
            <h3 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-tight text-heading">
              Gửi yêu cầu của bạn
            </h3>
            <p className="mt-1 font-body text-xs sm:text-sm text-ink-muted">
              Chọn vai trò của bạn để SPORTHUB hỗ trợ đúng nhu cầu nhanh nhất.
            </p>

            {/* Bộ chuyển đổi vai trò trực tiếp (Thay thế thẻ select cũ) */}
            <div
              role="group"
              aria-label="Chọn vai trò liên hệ"
              className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl bg-surface-muted p-1.5"
            >
              {Object.entries(CONTACT_ROLE_CONFIG).map(([roleKey, config]) => {
                const RoleIcon = config.Icon;
                const isSelected = selectedRole === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => setSelectedRole(roleKey)}
                    className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 font-heading text-sm sm:text-base font-bold tracking-wide transition-all cursor-pointer ${
                      isSelected
                        ? "bg-emerald text-white shadow-xs"
                        : "text-heading hover:bg-border-subtle/40"
                    }`}
                  >
                    <RoleIcon size={16} />
                    <span>{config.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 font-body text-xs text-eyebrow">
              {roleInfo.shortDescription}
            </p>

            {/* Form nhập thông tin */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ho-ten-lien-he"
                    className="block font-heading text-xs font-bold uppercase tracking-wider text-heading"
                  >
                    Họ và tên
                  </label>
                  <input
                    id="ho-ten-lien-he"
                    type="text"
                    placeholder="Nguyễn Văn A"
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface-muted/40 px-3.5 py-2.5 font-body text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="so-dien-thoai-lien-he"
                    className="block font-heading text-xs font-bold uppercase tracking-wider text-heading"
                  >
                    Số điện thoại
                  </label>
                  <input
                    id="so-dien-thoai-lien-he"
                    type="tel"
                    placeholder="090x xxx xxx"
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-surface-muted/40 px-3.5 py-2.5 font-body text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="noi-dung-lien-he"
                  className="block font-heading text-xs font-bold uppercase tracking-wider text-heading"
                >
                  Nội dung trao đổi
                </label>
                <textarea
                  id="noi-dung-lien-he"
                  rows={3}
                  placeholder={roleInfo.messagePlaceholder}
                  className="mt-1.5 w-full resize-none rounded-xl border border-border-subtle bg-surface-muted/40 px-3.5 py-2.5 font-body text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <Button type="submit" size="lg" className="h-12 w-full shadow-xs">
                <Send
                  size={16}
                  className="text-champagne transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
                <span>{roleInfo.submitLabel}</span>
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}