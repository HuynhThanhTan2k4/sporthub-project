import { useState } from "react";
import { Search, SlidersHorizontal, LayoutGrid, ShieldCheck } from "lucide-react";

// ===== 1. DỮ LIỆU 4 BƯỚC ĐẶT SÂN =====
const BOOKING_STEPS = [
  {
    stepNumber: "01",
    title: "Nhập nhu cầu tìm sân",
    description:
      "Tìm tên sân hoặc phường/khu vực, chọn ngày chơi, khung giờ bắt đầu và loại sân phù hợp với đội của bạn.",
    Icon: Search,
  },
  {
    stepNumber: "02",
    title: "So sánh & chọn sân",
    description:
      "Xem danh sách các sân phù hợp, đối chiếu vị trí, giá thuê, tiện ích và bấm chọn để xem lịch chi tiết.",
    Icon: SlidersHorizontal,
  },
  {
    stepNumber: "03",
    title: "Chọn sân con phù hợp",
    description:
      "Quan sát trực quan bảng giờ thực tế của từng sân con (Sân A, Sân B...), bấm chọn khung giờ bạn ưng ý.",
    Icon: LayoutGrid,
  },
  {
    stepNumber: "04",
    title: "Giữ chỗ & xác nhận",
    description:
      "Hệ thống tạm giữ chỗ tránh trùng lịch, bạn kiểm tra lại chi phí và gửi yêu cầu đặt sân thành công.",
    Icon: ShieldCheck,
  },
];

// ===== 2. COMPONENT SECTION 4 =====
export default function BookingStepsSection() {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <section
      id="huong-dan"
      aria-labelledby="tieu-de-huong-dan"
      className="border-t border-light-green bg-mint py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* 2.1. Khối tiêu đề căn giữa */}
        <div className="mx-auto max-w-4xl text-center">
          <span className="font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-emerald">
            Quy trình nhanh gọn
          </span>
          <h2
            id="tieu-de-huong-dan"
            className="mt-1 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-forest"
          >
            Hướng dẫn đặt sân trong 4 bước
          </h2>
          <p className="mt-3 font-body text-sm sm:text-base text-ink-muted leading-relaxed sm:whitespace-nowrap">
            Từ tìm kiếm đến khi giữ chỗ thành công: Lịch sân luôn được cập nhật
            trực quan, rõ ràng và minh bạch.
          </p>
        </div>

        {/* 2.2. Lưới 4 thẻ bước với hiệu ứng HoverEffect */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKING_STEPS.map((step, index) => {
            const Icon = step.Icon;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={step.stepNumber}
                className="relative group block p-2 h-full w-full"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* LỚP NỀN HIGHLIGHT ACETERNITY BUNG NỞ MỀM MẠI PHÍA SAU */}
                <span
                  className={`absolute inset-0 rounded-3xl bg-emerald/10 transition-all duration-300 pointer-events-none ${
                    isHovered ? "opacity-100 scale-100" : "opacity-0 scale-95"
                  }`}
                  aria-hidden="true"
                />

                {/* THẺ CHÍNH: ĐƯỜNG XANH ĐỈNH BORDER-T-4 BORDER-FOREST */}
                <div className="relative z-10 flex h-full flex-col justify-between rounded-2xl border border-light-green border-t-4 border-t-forest bg-page p-6 shadow-[0_2px_8px_rgba(24,56,45,0.04)] transition-all duration-200 group-hover:border-emerald group-hover:border-t-forest">
                  <div>
                    {/* Header: SỐ CỠ LỚN VÀ ICON GIỮ MÀU TĨNH KHÔNG ĐỔI KHI HOVER */}
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-5xl sm:text-6xl font-extrabold tracking-tight text-muted-emerald/30">
                        {step.stepNumber}
                      </span>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pale-green text-emerald">
                        <Icon size={22} strokeWidth={2.2} />
                      </div>
                    </div>

                    {/* Tiêu đề bước */}
                    <h3 className="mt-5 font-heading text-lg sm:text-xl font-bold uppercase tracking-wide text-forest">
                      {step.title}
                    </h3>

                    {/* Mô tả bước */}
                    <p className="mt-2 font-body text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
