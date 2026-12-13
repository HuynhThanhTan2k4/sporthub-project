import { useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { TODAY_DATE, formatWeekdayAndDate } from "../../utils/date-utils";
import { formatCurrencyVnd } from "../../utils/format-utils";
import { useFieldDetail } from "../../hooks/use-field-detail";
import FieldDetailHeader from "./components/field-detail-header";
import ScheduleDateBar from "./components/schedule-date-bar";
import FieldScheduleTabs from "./components/field-schedule-tabs";
import Button from "../../components/ui/button";

const BOOKING_DRAFT_KEY = "sporthub_booking_draft";

// ===== TRANG CHI TIẾT CỤM SÂN (/fields/:id) =====
export default function FieldDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Lấy ngày từ ?date=... trên URL (nếu hợp lệ >= hôm nay), mặc định là hôm nay
  const initialDateParam = searchParams.get("date");
  const initialDate =
    initialDateParam && initialDateParam >= TODAY_DATE ? initialDateParam : TODAY_DATE;

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [activeType, setActiveType] = useState("");          // Tab loại sân đang mở (Sân 5 / 7 / 11)
  const [selectedBooking, setSelectedBooking] = useState(null); // Ô 90 phút đang được chọn

  // Dữ liệu truyền sẵn từ FieldCard (chỉ dùng khi khớp đúng id trên URL)
  const preloadedField =
    location.state?.field && String(location.state.field.id) === String(id)
      ? location.state.field
      : null;

  // ===== 1. LẤY DỮ LIỆU CỤM SÂN & LỊCH TRỐNG QUA CUSTOM HOOK =====
  const {
    field,
    isLoadingField,
    fieldError,
    scheduleGroups,
    isLoadingSchedule,
    scheduleError,
    reloadSchedule,
  } = useFieldDetail(id, selectedDate, preloadedField);

  // Nếu tab đang chọn không tồn tại trong lịch của sân này -> tự chọn tab đầu tiên
  const resolvedActiveType = scheduleGroups.some((g) => g.type === activeType)
    ? activeType
    : scheduleGroups[0]?.type || "";

  // ===== 2. XỬ LÝ TƯƠNG TÁC NGƯỜI DÙNG =====
  const handleSelectDate = (nextDate) => {
    setSelectedDate(nextDate);
    setSelectedBooking(null); // Đổi ngày thì xóa ô đang chọn ở ngày cũ
  };

  const handleSelectSlot = (subField, slot) => {
    const cleanSubField = { id: subField.id, name: subField.name, type: subField.type };

    setSelectedBooking((current) => {
      // Bấm lại đúng ô đang chọn -> bỏ chọn
      if (current && current.subField.id === cleanSubField.id && current.slot.id === slot.id) {
        return null;
      }
      return { subField: cleanSubField, slot, price: slot.price };
    });
  };

  const handleProceed = () => {
    if (!selectedBooking || !field) return;
    const bookingDraft = { field, selectedDate, selectedBooking };
    try {
      sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(bookingDraft)); // Giữ dữ liệu khi F5 ở /booking
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage; vẫn truyền qua location.state
    }
    navigate("/booking", { state: bookingDraft });
  };

  // ===== 3. TRẠNG THÁI ĐANG TẢI HOẶC KHÔNG TÌM THẤY CỤM SÂN =====
  if (isLoadingField) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-pale-green pt-24 pb-16 px-4 text-ink">
        <Loader2 className="size-8 animate-spin text-emerald" />
        <p className="font-body text-sm font-medium text-ink-muted">
          Đang tải thông tin cụm sân...
        </p>
      </div>
    );
  }

  if (fieldError || !field) {
    return (
      <div className="min-h-[70vh] bg-pale-green pt-28 pb-16 px-4">
        <div className="mx-auto max-w-lg rounded-2xl border border-light-green bg-white p-8 text-center shadow-[0_2px_8px_rgba(24,56,45,0.04)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-500">
            <AlertCircle size={26} />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold uppercase text-forest">
            Không tìm thấy cụm sân
          </h1>
          <p className="mt-2 font-body text-sm text-ink-muted">
            {fieldError || "Cụm sân bạn truy cập không tồn tại hoặc đã ngừng hoạt động."}
          </p>
          <Button to="/fields" className="mt-6">
            Quay lại danh sách sân
          </Button>
        </div>
      </div>
    );
  }

  // Tính số tiền cọc ước tính theo % cọc thật từ pricing_rules (làm tròn nghìn)
  const depositPercent = selectedBooking?.slot.depositPercent ?? 30;
  const depositEstimate = selectedBooking
    ? Math.round((selectedBooking.price * depositPercent) / 100 / 1000) * 1000
    : 0;

  return (
    <div className="bg-pale-green text-ink">
      {/* ===== 4. HEADER TỔNG QUAN CỤM SÂN ===== */}
      <FieldDetailHeader field={field} subFieldGroups={scheduleGroups} />

      {/* ===== 5. CHỌN NGÀY + LƯỚI LỊCH THEO TAB LOẠI SÂN ===== */}
      <section
        aria-label="Chọn ngày và khung giờ đặt sân"
        className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-3"
      >
        <ScheduleDateBar selectedDate={selectedDate} onSelectDate={handleSelectDate} />

        <FieldScheduleTabs
          scheduleGroups={scheduleGroups}
          activeType={resolvedActiveType}
          selectedBooking={selectedBooking}
          isLoading={isLoadingSchedule}
          errorMessage={scheduleError}
          onRetry={reloadSchedule}
          onChangeType={setActiveType}
          onSelectSlot={handleSelectSlot}
        />
      </section>

      {/* ===== 6. THANH TÓM TẮT ĐÁY (STICKY) KHI ĐÃ CHỌN 1 Ô ===== */}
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
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emerald/75" />
                <span>{formatWeekdayAndDate(selectedDate)}</span>
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emerald/75" />
                <strong className="text-emerald">
                  {selectedBooking.slot.startTime} – {selectedBooking.slot.endTime} (90 phút)
                </strong>
              </div>

              <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
                <span className="font-heading text-2xl font-bold leading-none text-forest">
                  {formatCurrencyVnd(selectedBooking.price)}
                </span>
                <span className="inline-flex flex-wrap items-center gap-2 font-body text-xs font-semibold text-muted-emerald">
                  <span>{selectedBooking.slot.isPeakHour ? "Giờ vàng" : "Giờ thường"}</span>
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emerald/75" />
                  <span>
                    {selectedBooking.slot.isPeakHour || !selectedBooking.slot.allowPayLater
                      ? `cọc tối thiểu ${formatCurrencyVnd(depositEstimate)} qua QR`
                      : "hỗ trợ trả sau 0đ hoặc QR"}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Button variant="secondary" size="sm" onClick={() => setSelectedBooking(null)}>
                Bỏ chọn
              </Button>

              <Button size="sm" onClick={handleProceed} className="flex-1 sm:flex-initial">
                <span>Tiếp tục</span>
                <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}