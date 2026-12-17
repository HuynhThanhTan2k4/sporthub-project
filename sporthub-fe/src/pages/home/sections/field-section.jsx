import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FieldCard, { FieldCardSkeleton } from "../../../components/field-card";
import { getFeaturedFields } from "../../../services/field-api";

// ===== 1. KHỐI SECTION 3: SÂN BÓNG NỔI BẬT =====
export default function FeaturedFieldsSection() {
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let isCancelled = false;

    getFeaturedFields()
      .then((result) => {
        if (!isCancelled) setFields(result);
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err.message || "Không thể tải danh sách sân bóng nổi bật.");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <section
      id="san-noi-bat"
      aria-labelledby="tieu-de-san-noi-bat"
      className="border-t border-border-subtle bg-pale-green py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Tiêu đề Section */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider text-eyebrow">
              Địa điểm được đánh giá cao
            </span>
            <h2
              id="tieu-de-san-noi-bat"
              className="mt-1 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-heading"
            >
              Sân bóng nổi bật tại TP.HCM
            </h2>
          </div>

          <p className="max-w-xl font-body text-sm sm:text-base text-ink-muted leading-relaxed">
            Mặt cỏ đạt chuẩn, thông tin liên hệ minh bạch và cập nhật đầy đủ
            các loại sân hiện có tại từng cụm sân.
          </p>
        </div>

        {/* Trạng thái đang tải */}
        {isLoading && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <FieldCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {/* Trạng thái lỗi */}
        {!isLoading && error && (
          <div className="mt-10 rounded-2xl border border-rose-500/25 bg-surface p-6 text-center font-body text-sm text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        {/* Trạng thái chưa có dữ liệu */}
        {!isLoading && !error && fields.length === 0 && (
          <div className="mt-10 rounded-2xl border border-border-subtle bg-surface p-6 text-center font-body text-sm text-ink-muted">
            Hiện chưa có sân bóng nổi bật nào.
          </div>
        )}

        {/* Lưới 3 thẻ sân bóng thật từ API */}
        {!isLoading && !error && fields.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {fields.map((field) => (
              <FieldCard
                key={field.id}
                field={field}
                onBooking={(selectedField) =>
                  navigate(`/fields/${selectedField.id}`, {
                    state: { field: selectedField },
                  })
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}