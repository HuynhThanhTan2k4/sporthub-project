import { useEffect, useState } from "react";
import { Star, MapPin, Quote } from "lucide-react";
import { getFeaturedReviews } from "../../../services/engagement-api";

// ===== 1. DỮ LIỆU ĐÁNH GIÁ THỰC TỪ NGƯỜI SỬ DỤNG =====
const FIELD_REVIEWS = [
  {
    id: 1,
    rating: "5.0",
    stars: 5,
    userName: "Nguyễn Minh Tuấn",
    fieldName: "Sân Bóng Đá Chảo Lửa (Sân 7)",
    comment:
      "Mặt cỏ mới và êm, độ bám giày tốt khi trời mưa nhẹ. Mình xem lịch trống trên web rồi đặt khung 19h30 tối thứ 4 rất nhanh, đến sân là có sân đá ngay không bị trùng lịch.",
  },
  {
    id: 2,
    rating: "4.9",
    stars: 5,
    userName: "Trần Hoàng Nam",
    fieldName: "Cụm Sân Thể Thao Celadon (Sân 5)",
    comment:
      "Hệ thống đèn chiếu sáng ban đêm rõ, không bị chói mắt. Không gian quanh sân thoáng, chỗ để xe rộng rãi, chủ sân xác nhận yêu cầu đặt chỗ trên hệ thống rất đúng giờ.",
  },
  {
    id: 3,
    rating: "4.8",
    stars: 5,
    userName: "Lê Quốc Bảo",
    fieldName: "Sân Bóng Cỏ Nhân Tạo K334 (Sân 7)",
    comment:
      "Giá thuê hợp lý cho sinh viên và đội văn phòng đá cố định hàng tuần. Bảng giờ trực quan giúp cả đội dễ chọn ca trống mà không cần phải gọi hỏi từng khung giờ như trước.",
  },
];

// ===== 2. COMPONENT SECTION 5: ĐÁNH GIÁ THỰC TỪ NGƯỜI SỬ DỤNG =====
export default function ReviewSection() {
  const [reviews, setReviews] = useState(FIELD_REVIEWS);

  useEffect(() => {
    let active = true;
    getFeaturedReviews()
      .then((res) => {
        const items = Array.isArray(res) ? res : res?.items;
        if (active && Array.isArray(items) && items.length > 0) {
          setReviews(
            items.map((r) => ({
              id: r.id,
              userName: r.userName || r.authorName || "Khách hàng SportHub",
              fieldName: r.fieldName || "Sân đối tác SportHub",
              stars: Number(r.rating || 5),
              rating: Number(r.rating || 5).toFixed(1),
              comment: r.comment,
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <section
      id="danh-gia"
      aria-labelledby="tieu-de-danh-gia"
      className="border-t border-light-green/80 bg-pale-green py-16 sm:py-20 text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* 2.1. Header: 2 dòng bắt đầu thẳng hàng nhau ở mép trái */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-emerald">
              Dữ liệu đánh giá minh bạch
            </span>
            <h2
              id="tieu-de-danh-gia"
              className="mt-1 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-forest"
            >
              Đánh giá thực <br />
              <span className="text-emerald">từ người sử dụng</span>
            </h2>
          </div>

          <p className="max-w-xl font-body text-sm sm:text-base text-ink-muted leading-relaxed">
            Tổng hợp nhận xét thực tế từ các đội bóng và cầu thủ sau khi hoàn
            tất lượt đặt sân trên SPORTHUB, giúp bạn chọn mặt sân ưng ý nhất
            trước mỗi trận đấu.
          </p>
        </div>

        {/* 2.2. Lưới 3 thẻ đánh giá */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col rounded-2xl border border-light-green bg-page p-6 sm:p-7 shadow-[0_2px_10px_rgba(24,56,45,0.04)]"
            >
              {/* Hàng trên: 1. Điểm đánh giá (trái) & Icon Quote (góc phải) */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`${review.rating} trên 5 sao`}
                  >
                    {Array.from({ length: review.stars }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className="h-4 w-4 fill-gold text-gold"
                      />
                    ))}
                  </div>
                  <span className="rounded-md border border-light-green bg-pale-green px-2 py-0.5 font-heading text-sm font-bold tracking-wide text-forest">
                    {review.rating}
                  </span>
                </div>

                <Quote
                  className="h-6 w-6 shrink-0 text-muted-emerald/35"
                  aria-hidden="true"
                />
              </div>

              {/* 2. Tên người dùng */}
              <h3 className="mt-4 font-heading text-xl sm:text-2xl font-bold uppercase tracking-wide text-forest">
                {review.userName}
              </h3>

              {/* 3. Sân bóng */}
              <p className="mt-1 flex items-center gap-1.5 font-body text-xs sm:text-sm font-semibold text-emerald">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{review.fieldName}</span>
              </p>

              {/* 4. Lời đánh giá (in nghiêng và đặt trong dấu ngoặc kép) */}
              <p className="mt-4 border-t border-light-green/70 pt-4 font-body text-xs sm:text-sm italic text-ink-muted leading-relaxed">
                "{review.comment}"
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
