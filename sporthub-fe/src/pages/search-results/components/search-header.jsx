
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import SearchBar from "../../../components/search-bar/search-bar";

// ===== KHỐI HEADER & THANH TÌM KIẾM TRANG KẾT QUẢ =====
export default function SearchHeader({ initialValues = {}, onSearch }) {
  return (
    <section
      aria-label="Thanh tìm kiếm sân bóng"
      className="relative z-20 bg-linear-to-br from-forest to-emerald pt-24 pb-7 sm:pb-10 px-4 sm:px-6 shadow-[0_8px_24px_rgba(14,36,31,0.14)]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 sm:mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-body text-xs text-light-green/80"
            >
              <Link
                to="/home"
                className="hover:text-champagne transition-colors"
              >
                Trang chủ
              </Link>
              <ChevronRight size={13} className="text-light-green/50" />
              <span className="font-semibold text-champagne">
                Tìm kiếm sân bóng
              </span>
            </nav>

            <h1 className="mt-4 sm:mt-5 font-heading text-2xl sm:text-4xl font-bold uppercase tracking-wide text-white">
              Danh sách sân bóng tại{" "}
              <span className="text-champagne">TP.HCM</span>
            </h1>
          </div>

          <p className="hidden sm:block font-body text-xs sm:text-sm text-light-green">
            Chọn cụm sân phù hợp để xem chi tiết và liên hệ đặt sân
          </p>
        </div>

        <SearchBar
          key={`${initialValues.fieldName || ""}|${initialValues.ward || ""}|${initialValues.playDate || ""}|${initialValues.startTime || ""}|${initialValues.fieldType || ""}`}
          initialValues={initialValues}
          onSearch={onSearch}
        />
      </div>
    </section>
  );
}