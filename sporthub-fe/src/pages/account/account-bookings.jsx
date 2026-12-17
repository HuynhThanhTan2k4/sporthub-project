import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Star, XCircle } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import { getMyBookings } from "../../services/auth-api";
import { cancelBookingOrder } from "../../services/booking-api";
import { createReview } from "../../services/engagement-api";
import { FALLBACK_FIELD_IMAGE, handleFieldImageError } from "../../utils/image-utils";

const STATUS_TABS = [
  { key: "ALL", label: "Tất cả" },
  { key: "PENDING", label: "Chờ thanh toán" },
  { key: "CONFIRMED", label: "Đã xác nhận" },
  { key: "CANCELLED", label: "Đã hủy" },
];

const STATUS_BADGE = {
  PENDING: { label: "Chờ thanh toán", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  PENDING_PAYMENT: { label: "Chờ thanh toán", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  CONFIRMED: { label: "Đã xác nhận", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  CANCELLED: { label: "Đã hủy", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  EXPIRED: { label: "Hết hạn giữ chỗ", cls: "bg-gray-100 text-gray-600 border-gray-200" },
};

function formatCurrency(value) {
  return `${new Intl.NumberFormat("vi-VN").format(Number(value || 0))}đ`;
}

export default function AccountBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [feedback, setFeedback] = useState(null);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

  useEffect(() => {
    let active = true;
    getMyBookings()
      .then((res) => {
        if (!active) return;
        const items = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
        setBookings(items);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Không thể tải lịch sử đặt sân.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "PENDING") return b.status === "PENDING" || b.status === "PENDING_PAYMENT";
    if (activeTab === "CONFIRMED") return b.status === "CONFIRMED";
    if (activeTab === "CANCELLED") return b.status === "CANCELLED" || b.status === "EXPIRED";
    return true;
  });

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmittingReview(true);
    try {
      await createReview({
        fieldId: reviewTarget.fieldId,
        bookingId: reviewTarget.id,
        rating,
        comment: comment.trim(),
      });
      setBookings((prev) =>
        prev.map((item) =>
          item.id === reviewTarget.id ? { ...item, hasReviewed: true, canReview: false } : item
        )
      );
      setReviewTarget(null);
      setComment("");
      setRating(5);
      setFeedback({ type: "success", text: "Cảm ơn bạn đã gửi đánh giá sân!" });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể gửi đánh giá." });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setSubmittingCancel(true);
    try {
      await cancelBookingOrder(cancelTarget.bookingCode, {
        customerPhone: user?.phone || "",
        reason: cancelReason.trim() || "Người chơi tự hủy lịch",
      });
      setBookings((prev) =>
        prev.map((item) =>
          item.id === cancelTarget.id ? { ...item, status: "CANCELLED", canCancel: false } : item
        )
      );
      setCancelTarget(null);
      setCancelReason("");
      setFeedback({ type: "success", text: "Đã hủy đơn đặt sân thành công." });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể hủy đơn đặt sân." });
    } finally {
      setSubmittingCancel(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#f4f7f5] py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f291e]">Lịch đặt của tôi</h1>
            <p className="text-sm text-[#4a6357]">
              Theo dõi trạng thái thanh toán, hủy lịch trước giờ đá hoặc đánh giá trải nghiệm sân.
            </p>
          </div>
          <Link
            to="/fields"
            className="px-4 py-2.5 rounded-xl bg-[#0f4c3a] text-white text-sm font-semibold hover:bg-[#0b3b2d] transition text-center"
          >
            + Đặt sân mới
          </Link>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-sm font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === tab.key
                  ? "bg-[#0f4c3a] text-white shadow-xs"
                  : "bg-white text-[#1b3a2d] border border-emerald-100 hover:bg-emerald-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-emerald-100 p-12 text-center text-sm text-[#4a6357]">
            Đang tải lịch sử đặt sân...
          </div>
        ) : error ? (
          <div className="bg-rose-50 rounded-2xl border border-rose-200 p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-emerald-100 p-12 text-center space-y-3">
            <p className="text-sm font-medium text-[#4a6357]">Chưa có đơn đặt sân nào trong mục này.</p>
            <Link
              to="/fields"
              className="inline-block px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100"
            >
              Khám phá sân bóng ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const badge = STATUS_BADGE[booking.status] || {
                label: booking.status,
                cls: "bg-gray-100 text-gray-700 border-gray-200",
              };
              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs flex flex-col md:flex-row gap-5"
                >
                  <img
                    src={booking.fieldCoverImage || FALLBACK_FIELD_IMAGE}
                    alt={booking.fieldName}
                    onError={handleFieldImageError}
                    className="w-full md:w-44 h-32 object-cover rounded-xl bg-emerald-50 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        {booking.bookingCode}
                      </span>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#0f291e] truncate">{booking.fieldName}</h2>
                    <p className="text-xs text-[#4a6357] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{booking.fieldAddress}</span>
                    </p>

                    <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#1b3a2d] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                        {booking.bookingDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-700" />
                        {booking.startTime} - {booking.endTime}
                      </span>
                      <span>
                        {booking.subFieldName} ({booking.fieldType})
                      </span>
                    </div>
                  </div>

                  <div className="md:w-52 flex flex-col justify-between items-start md:items-end border-t md:border-t-0 md:border-l border-emerald-50 pt-4 md:pt-0 md:pl-5 gap-3">
                    <div className="md:text-right">
                      <p className="text-[11px] text-[#4a6357]">Tổng tiền sân</p>
                      <p className="text-lg font-bold text-[#0f4c3a]">{formatCurrency(booking.totalAmount)}</p>
                      <p className="text-[11px] text-[#4a6357]">
                        Đã trả: {formatCurrency(booking.paidAmount)} • {booking.paymentMethod}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {booking.canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Hủy đặt sân
                        </button>
                      )}
                      {booking.canReview && !booking.hasReviewed && (
                        <button
                          type="button"
                          onClick={() => setReviewTarget(booking)}
                          className="px-3 py-1.5 rounded-lg bg-[#0f4c3a] text-white text-xs font-semibold hover:bg-[#0b3b2d] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5" />
                          Đánh giá sân
                        </button>
                      )}
                      {booking.hasReviewed && (
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                          Đã đánh giá
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-[#0f291e]">Đánh giá {reviewTarget.fieldName}</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`${star} sao`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm..."
              required
              className="w-full rounded-xl border border-emerald-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold hover:bg-[#0b3b2d] cursor-pointer disabled:opacity-60"
              >
                {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmCancel}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-[#0f291e]">
              Xác nhận hủy đơn {cancelTarget.bookingCode}
            </h3>
            <p className="text-xs text-[#4a6357]">
              Khung giờ đã đặt sẽ được mở lại cho người chơi khác.
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Lý do hủy sân (không bắt buộc)"
              className="w-full rounded-xl border border-emerald-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 cursor-pointer"
              >
                Giữ lại
              </button>
              <button
                type="submit"
                disabled={submittingCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer disabled:opacity-60"
              >
                {submittingCancel ? "Đang hủy..." : "Xác nhận hủy"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
