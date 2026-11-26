import {
  Clock,
  LayoutGrid,
  Map,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import Breadcrumb from "../../../components/ui/breadcrumb";

// ===== KHỐI 1: HEADER GỘP TỔNG QUAN CỤM SÂN (KHÓA CỨNG CHIỀU CAO DESKTOP) =====
export default function FieldDetailHeader({ field, subFieldGroups = [] }) {
  if (!field) return null;

  return (
    <section
      aria-label="Thông tin tổng quan cụm sân"
      className="relative z-20 pt-24 pb-8 sm:pb-10"
    >
      {/* 1.1. Nền chuyển sắc xanh rừng -> emerald đồng bộ Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-linear-to-br from-forest to-emerald shadow-[0_10px_28px_rgba(14,36,31,0.16)]"
      >
        <div className="absolute -top-20 right-1/4 h-72 w-2xl rounded-full bg-gold/12 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* 1.2. Breadcrumb */}
        <Breadcrumb
          items={[
              { label: "Trang chủ", to: "/home" },
              { label: "Tìm kiếm sân bóng", to: "/fields" },
              { label: field.name },
          ]}
        />

        {/* 1.3. Lưới 2 cột — khóa đồng bộ chiều cao 344px trên Desktop */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Cột trái: Ảnh cụm sân cố định tỷ lệ/chiều cao (không nhảy theo ảnh gốc) */}
          <div className="lg:col-span-5">
            <div className="relative aspect-16/10 lg:aspect-auto lg:h-[344px] w-full overflow-hidden rounded-2xl border border-white/15 bg-dark-emerald shadow-lg">
              <img
                src={field.coverImage}
                alt={field.name}
                className="h-full w-full object-cover object-center"
              />

              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-dark-emerald/85 px-2.5 py-1 font-body text-xs font-semibold text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Mở cửa 05:30 – 23:00</span>
              </div>

              <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-dark-emerald/85 px-2.5 py-1 font-body text-xs font-semibold text-white backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-champagne text-champagne" />
                <span>{field.rating}</span>
                <span className="font-normal text-light-green">
                  ({field.reviewsCount} đánh giá)
                </span>
              </div>
            </div>
          </div>

          {/* Cột phải */}
          <div className="lg:col-span-7 lg:h-[344px] flex min-w-0 flex-col justify-between gap-4 lg:gap-0">
            {/* 1: Tên sân */}
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-[34px] font-bold uppercase tracking-normal text-white leading-[1.15]">
              {field.name}
            </h1>

            {/* 2: Khung thông tin */}
            <div className="space-y-3 rounded-2xl border border-white/12 bg-dark-emerald/35 p-4 sm:px-5 sm:py-4 backdrop-blur-xs">
              {/* Hàng 1: Địa chỉ (luôn cố định đúng 2 dòng) */}
              <div className="flex items-center gap-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-champagne">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    title={field.address}
                    className="truncate font-body text-sm font-semibold text-white leading-snug"
                  >
                    {field.address}
                  </p>
                  <p className="mt-0.5 truncate font-body text-xs text-light-green/80">
                    {field.legacyArea
                      ? `Khu vực cũ: ${field.legacyArea}, TP.HCM`
                      : "Khu vực: TP.HCM"}
                  </p>
                </div>
              </div>

              {/* Hàng 2: Giờ hoạt động */}
              <div className="flex items-center gap-3.5 border-t border-white/10 pt-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-champagne">
                  <Clock className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-xs text-light-green/80">
                    Giờ hoạt động
                  </p>
                  <p className="truncate font-body text-sm font-semibold text-white">
                    05:30 – 23:00 hàng ngày
                  </p>
                </div>
              </div>

              {/* Hàng 3: Các loại sân hiện có */}
              <div className="flex items-center gap-3.5 border-t border-white/10 pt-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-champagne">
                  <LayoutGrid className="h-4 w-4" />
                </span>
                <div className="flex min-w-0 flex-1 flex-wrap lg:flex-nowrap items-center gap-2 overflow-hidden">
                  <span className="shrink-0 font-body text-xs text-light-green/80 mr-0.5">
                    Loại sân:
                  </span>
                  {subFieldGroups.map((group) => (
                    <span
                      key={group.type}
                      className="shrink-0 rounded-lg border border-champagne/40 bg-dark-emerald/60 px-2.5 py-1 font-body text-xs font-bold text-champagne"
                    >
                      {group.type} ({group.subFields.length} sân)
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 3: Hàng nút liên hệ & bản đồ */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${field.phone}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-champagne bg-champagne px-5 font-body text-sm font-bold text-forest transition-colors hover:bg-gold hover:border-gold"
              >
                <Phone className="h-4 w-4" />
                <span>Gọi {field.phone}</span>
              </a>

              <a
                href={field.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 font-body text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Map className="h-4 w-4 text-champagne" />
                <span>Mở Google Maps</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}