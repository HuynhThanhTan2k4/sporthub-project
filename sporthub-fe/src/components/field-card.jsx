import { Star, MapPin, Phone, Map, ArrowRight } from "lucide-react";

/**
 * Component Thẻ Sân Bóng (Field Card)
 */
export default function FieldCard({ field, onBooking }) {
  if (!field) return null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-light-green bg-page p-3 sm:p-0 shadow-[0_2px_8px_rgba(24,56,45,0.04)] transition-colors duration-200 hover:border-emerald h-full">
      {/* KHỐI TRÊN: Mobile xếp ngang (flex-row), Desktop xếp dọc (sm:flex-col) */}
      <div className="flex gap-3.5 sm:flex-col sm:gap-0 flex-1">
        {/* 1. Khối ảnh sân & Đánh giá sao */}
        <div className="relative h-26 w-28 shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-full sm:rounded-none sm:aspect-16/10 bg-pale-green">
          <img
            src={field.coverImage}
            alt={field.name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />

          {/* Huy hiệu Sao & Số lượng đánh giá */}
          <div className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 flex items-center gap-1 rounded-md sm:rounded-lg bg-dark-emerald/85 px-1.5 py-0.5 sm:px-2.5 sm:py-1 font-body text-[11px] sm:text-xs font-semibold text-white backdrop-blur-sm">
            <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-champagne text-champagne" />
            <span>{field.rating}</span>
            <span className="font-normal text-light-green">
              ({field.reviewsCount}
              <span className="hidden sm:inline"> đánh giá</span>)
            </span>
          </div>

          {/* Đường viền nhấn mảnh đáy ảnh (Desktop) */}
          <div className="hidden sm:block absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-forest transition-transform duration-300 ease-out group-hover:scale-x-100" />
        </div>

        {/* 2. Thông tin sân bóng (Tên, Địa chỉ, Loại sân) */}
        <div className="flex min-w-0 flex-1 flex-col justify-between sm:p-5 sm:pb-0">
          <div>
            <h3 className="font-heading text-lg sm:text-2xl font-bold uppercase tracking-wide text-forest transition-colors duration-200 group-hover:text-emerald line-clamp-1">
              {field.name}
            </h3>

            <p className="mt-0.5 sm:mt-1.5 flex items-start gap-1 sm:gap-1.5 font-body text-xs sm:text-sm text-ink-muted line-clamp-1">
              <MapPin className="mt-0.5 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-emerald" />
              <span className="truncate">{field.address}</span>
            </p>
          </div>

          {/* Hàng hiển thị Loại sân */}
          <div className="mt-2 sm:mt-4 flex items-center justify-between gap-1.5 rounded-lg sm:rounded-xl border border-light-green/70 bg-pale-green/70 px-2.5 py-1.5 sm:px-3.5 sm:py-2.5">
            <span className="font-body text-[11px] sm:text-xs font-medium text-ink-muted shrink-0">
              Loại sân:
            </span>
            <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-1.5">
              {field.fieldTypes?.map((type) => (
                <span
                  key={type}
                  className="rounded-md sm:rounded-lg border border-light-green bg-white px-2 py-0.5 sm:px-2.5 sm:py-1 font-body text-[11px] sm:text-xs font-bold text-forest"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Chân thẻ: Số điện thoại, Google Maps & Nút đặt sân */}
      <div className="mt-2.5 pt-2.5 border-t border-light-green/60 sm:border-0 sm:mt-auto sm:p-5 sm:pt-4 flex items-center gap-2">
        <a
          href={`tel:${field.phone}`}
          title={`Gọi điện: ${field.phone}`}
          className="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-light-green bg-white px-2.5 sm:px-3 font-body text-xs font-semibold text-forest transition-colors duration-150 hover:border-emerald hover:bg-pale-green"
        >
          <Phone className="h-3.5 w-3.5 text-emerald" />
          <span>{field.phone}</span>
        </a>

        <a
          href={field.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Xem vị trí trên Google Maps"
          className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-light-green bg-white text-forest transition-colors duration-150 hover:border-emerald hover:bg-pale-green"
        >
          <Map className="h-4 w-4 text-emerald" />
        </a>

        <button
          type="button"
          onClick={() => onBooking && onBooking(field)}
          className="group/btn flex h-9 sm:h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald px-3 sm:px-4 font-heading text-xs sm:text-sm font-bold uppercase tracking-wider text-white transition-colors duration-150 hover:bg-forest cursor-pointer"
        >
          <span>Đặt sân</span>
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-champagne transition-transform duration-150 group-hover/btn:translate-x-1" />
        </button>
      </div>
    </article>
  );
}

// ===== KHUNG XƯƠNG THẺ SÂN BÓNG (DÙNG CHUNG CHO TRANG CHỦ & TRANG TÌM KIẾM) =====
export function FieldCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl border border-light-green bg-page p-3 sm:p-0 shadow-[0_2px_8px_rgba(24,56,45,0.04)] h-full animate-pulse"
    >
      <div className="flex gap-3.5 sm:flex-col sm:gap-0 flex-1">
        {/* Khung xương ảnh sân */}
        <div className="h-26 w-28 shrink-0 rounded-xl sm:h-auto sm:w-full sm:rounded-none sm:aspect-16/10 bg-light-green/75" />

        {/* Khung xương thông tin sân */}
        <div className="flex min-w-0 flex-1 flex-col justify-between sm:p-5 sm:pb-0">
          <div>
            <div className="h-5 sm:h-7 w-3/4 rounded-lg bg-light-green/85" />
            <div className="mt-2 sm:mt-2.5 h-3.5 sm:h-4 w-11/12 rounded-md bg-light-green/65" />
          </div>

          <div className="mt-2 sm:mt-4 flex items-center justify-between gap-2 rounded-lg sm:rounded-xl border border-light-green/60 bg-pale-green/60 px-2.5 py-1.5 sm:px-3.5 sm:py-2.5">
            <div className="h-3.5 w-14 rounded bg-light-green/75" />
            <div className="flex items-center gap-1.5">
              <div className="h-5 sm:h-6 w-12 rounded-md bg-light-green/80" />
              <div className="h-5 sm:h-6 w-12 rounded-md bg-light-green/80" />
            </div>
          </div>
        </div>
      </div>

      {/* Khung xương chân thẻ */}
      <div className="mt-2.5 pt-2.5 border-t border-light-green/60 sm:border-0 sm:mt-auto sm:p-5 sm:pt-4 flex items-center gap-2">
        <div className="h-9 sm:h-10 w-28 rounded-xl bg-light-green/70" />
        <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-light-green/70" />
        <div className="h-9 sm:h-10 flex-1 rounded-xl bg-light-green/85" />
      </div>
    </div>
  );
}