import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildFieldSearchParams } from "../../../utils/search-params";
import { useFieldWards } from "../../../hooks/use-field-wards";
import SearchBar from "../../../components/search-bar/search-bar";

export default function HeroSection() {
  const [quickSelection, setQuickSelection] = useState({ ward: "", version: 0 });
  const navigate = useNavigate();

  const {
    wardOptions,
    isLoading: isLoadingWards,
    error: wardsError,
  } = useFieldWards();
  const popularWards = wardOptions.slice(0, 5);

  const handleSearch = (filters) => {
    const query = buildFieldSearchParams(filters).toString();
    navigate(query ? `/fields?${query}` : "/fields");
  };

  return (
    <section
      id="trang-chu"
      className="relative z-20 pt-32 pb-20 md:pt-40 md:pb-28"
    >
      {/* ===== 1. KHỐI NỀN CHUYỂN SẮC NHẸ (#18382D -> #295A50) ===== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-linear-to-br from-forest to-emerald shadow-[0_12px_32px_rgba(14,36,31,0.16)]"
      >
        <div className="absolute -top-24 left-1/2 h-96 w-3xl -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />
      </div>

      {/* ===== 2. NỘI DUNG CHÍNH CỦA HERO ===== */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 text-center">
        {/* 2.1. Nhãn giới thiệu */}
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-dark-emerald/60 px-4 py-1.5 font-body text-xs font-semibold uppercase tracking-widest text-champagne">
          Nền tảng đặt sân bóng đá mini tại TP.HCM
        </span>

        {/* 2.2. Tiêu đề chính (Trắng kết hợp Vàng champagne #D8B866) */}
        <h1 className="mt-6 font-heading text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-wide text-white leading-none">
          Tìm sân nhanh —{" "}
          <span className="text-champagne">Đặt lịch trực quan</span>
        </h1>

        {/* 2.3. Mô tả ngắn */}
        <p className="mx-auto mt-5 max-w-2xl font-body text-base sm:text-lg text-light-green leading-relaxed">
          Tìm sân bóng gần bạn, chọn khung giờ ưng ý và sẵn sàng cho những trận
          cầu đỉnh cao cùng đồng đội.
        </p>

        {/* 2.4. Thanh tìm kiếm */}
        <div className="mt-10">
          <SearchBar
            quickSelection={quickSelection}
            onWardChange={(nextWard) =>
              setQuickSelection((prev) => ({ ...prev, ward: nextWard }))
            }
            onSearch={handleSearch}
          />
        </div>

        {/* 2.5. Gợi ý chọn nhanh phường tìm nhiều */}
        {!isLoadingWards && !wardsError && popularWards.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 font-body text-xs text-light-green">
            <span className="font-heading text-base font-semibold tracking-wide text-white/90">
              Tìm nhiều:
            </span>
            {popularWards.map((wardItem) => {
              const isSelected = quickSelection.ward === wardItem.ward;

              return (
                <button
                  key={wardItem.ward}
                  type="button"
                  onClick={() =>
                    setQuickSelection((prev) => ({
                      ward: wardItem.ward,
                      version: prev.version + 1,
                    }))
                  }
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? "border-champagne bg-champagne/20 text-champagne"
                      : "border-white/20 bg-white/10 text-light-green hover:border-champagne hover:text-champagne hover:bg-white/15"
                  }`}
                >
                  {wardItem.ward}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}