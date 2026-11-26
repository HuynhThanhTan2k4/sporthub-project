import { useMemo, useState } from "react";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TODAY_DATE, formatWeekdayAndDate } from "../../utils/date-utils";
import {
  FALLBACK_FIELD,
  buildSubFieldGroups,
  formatCurrencyVnd,
} from "../../data/mock-field-detail";
import FieldDetailHeader from "./components/field-detail-header";
import ScheduleDateBar from "./components/schedule-date-bar";
import FieldScheduleTabs from "./components/field-schedule-tabs";

// ===== TRANG CHI TIẾT CỤM SÂN (/fields/:id) =====
export default function FieldDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Nhận dữ liệu sân thật truyền từ FieldCard; dùng dữ liệu dự phòng nếu F5 trực tiếp
  const field = location.state?.field || { ...FALLBACK_FIELD, id: Number(id) || 1 };
  const subFieldGroups = useMemo(
    () => buildSubFieldGroups(field.fieldTypes),
    [field.fieldTypes]
  );

  const initialDateParam = searchParams.get("date");
  const initialDate =
    initialDateParam && initialDateParam >= TODAY_DATE ? initialDateParam : TODAY_DATE;

  const [selectedDate, setSelectedDate] = useState(initialDate);

  // Mở mặc định tab loại sân đầu tiên (ví dụ Sân 5)
  const [activeType, setActiveType] = useState(
    () => subFieldGroups[0]?.type || ""
  );

  const resolvedActiveType = subFieldGroups.some((g) => g.type === activeType)
    ? activeType
    : subFieldGroups[0]?.type || "";

  // Trạng thái chọn 1 ô 90 phút (Client State — chưa khóa Redis ở Bước 1)
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [previewNotice, setPreviewNotice] = useState("");

  // ===== 1. XỬ LÝ TƯƠNG TÁC =====
  const handleSelectDate = (nextDate) => {
    setSelectedDate(nextDate);
    setSelectedBooking(null);
    setPreviewNotice("");
  };

  const handleSelectSlot = (subField, slot) => {
    setPreviewNotice("");
    const price = slot.isPeakHour ? subField.peakPrice : subField.regularPrice;

    setSelectedBooking((current) => {
      if (
        current &&
        current.subField.id === subField.id &&
        current.slot.id === slot.id
      ) {
        return null;
      }
      return { subField, slot, price };
    });
  };

  const handleProceed = () => {
    if (!selectedBooking) return;
    const { subField, slot, price } = selectedBooking;
    const policy = slot.isPeakHour
      ? "Giờ vàng (yêu cầu cọc QR ở Bước 4)"
      : "Giờ thường (hỗ trợ trả sau 0đ hoặc QR)";
    setPreviewNotice(
      `Đã chọn ${subField.name} (${subField.type}) · ${formatWeekdayAndDate(selectedDate)} · ${slot.startTime}–${slot.endTime} · ${formatCurrencyVnd(price)} · ${policy}. (Bước 2–5 sẽ nối sau khi chốt giao diện Bước 1.)`
    );
  };

  const depositEstimate = selectedBooking
    ? Math.round((selectedBooking.price * 0.3) / 1000) * 1000
    : 0;

  return (
    <div className="bg-pale-green text-ink">
      {/* ===== 2. KHỐI 1: HEADER GỘP TỔNG QUAN CỤM SÂN ===== */}
      <FieldDetailHeader field={field} subFieldGroups={subFieldGroups} />

      {/* ===== 3. KHỐI 2 & 3: CHỌN NGÀY + BẢNG LỊCH THEO TAB LOẠI SÂN ===== */}
      <section
        aria-label="Chọn ngày và khung giờ đặt sân"
        className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-3"
      >
        <ScheduleDateBar
          selectedDate={selectedDate}
          onSelectDate={handleSelectDate}
        />

        <FieldScheduleTabs
          fieldId={field.id}
          subFieldGroups={subFieldGroups}
          activeType={resolvedActiveType}
          selectedDate={selectedDate}
          selectedBooking={selectedBooking}
          onChangeType={setActiveType}
          onSelectSlot={handleSelectSlot}
        />

        {/* Thông báo xem trước khi bấm Tiếp tục (tạm thay Bước 2–5 ở bản đầu) */}
        {previewNotice && (
          <div
            role="status"
            className="rounded-2xl border border-emerald bg-white p-4 font-body text-sm font-medium text-forest shadow-xs"
          >
            {previewNotice}
          </div>
        )}
      </section>

      {/* ===== 4. THANH TÓM TẮT ĐÁY (STICKY BOTTOM-0: TỰ DỪNG NGAY TRÊN FOOTER) ===== */}
      {selectedBooking && (
        <div
          aria-label="Tóm tắt khung giờ đã chọn"
          className="sticky bottom-0 z-30 border-t border-light-green bg-page/95 backdrop-blur-md shadow-[0_-8px_24px_rgba(14,36,31,0.12)]"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-body text-xs font-semibold text-ink-muted">
                <strong className="text-forest">
                  {selectedBooking.subField.name} ({selectedBooking.subField.type})
                </strong>
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                />
                <span>{formatWeekdayAndDate(selectedDate)}</span>
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                />
                <strong className="text-emerald">
                  {selectedBooking.slot.startTime} – {selectedBooking.slot.endTime} (90 phút)
                </strong>
              </div>

              <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
                <span className="font-heading text-xl sm:text-2xl font-bold leading-none text-forest">
                  {formatCurrencyVnd(selectedBooking.price)}
                </span>
                <span className="inline-flex flex-wrap items-center gap-2 font-body text-xs font-semibold text-muted-emerald">
                  <span>{selectedBooking.slot.isPeakHour ? "Giờ vàng" : "Giờ thường"}</span>
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-emerald/75"
                  />
                  <span>
                    {selectedBooking.slot.isPeakHour
                      ? `cọc tối thiểu ${formatCurrencyVnd(depositEstimate)} qua QR`
                      : "hỗ trợ trả sau 0đ hoặc QR"}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedBooking(null);
                  setPreviewNotice("");
                }}
                className="h-10 sm:h-9 rounded-lg border border-light-green bg-white px-3.5 font-body text-xs sm:text-sm font-semibold text-ink-muted transition-colors hover:border-emerald hover:text-forest cursor-pointer"
              >
                Bỏ chọn
              </button>

              <button
                type="button"
                onClick={handleProceed}
                className="group inline-flex h-10 sm:h-9 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-emerald px-5 font-heading text-base font-bold uppercase tracking-wider text-white transition-colors hover:bg-forest cursor-pointer"
              >
                <span>Tiếp tục</span>
                <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
