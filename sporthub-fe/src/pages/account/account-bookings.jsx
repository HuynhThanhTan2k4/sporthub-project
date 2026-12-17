import { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, Plus, Star, XCircle } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import { getMyBookings } from "../../services/auth-api";
import { cancelBookingOrder } from "../../services/booking-api";
import { createReview } from "../../services/engagement-api";
import { FALLBACK_FIELD_IMAGE, handleFieldImageError } from "../../utils/image-utils";
import Breadcrumb from "../../components/ui/breadcrumb";
import Button from "../../components/ui/button";

const STATUS_TABS = [
  { key: "ALL", label: "Tất cả" },
  { key: "PENDING", label: "Chờ thanh toán" },
  { key: "CONFIRMED", label: "Đã xác nhận" },
  { key: "CANCELLED", label: "Đã hủy" },
];

const STATUS_BADGE = {
  PENDING: {
    label: "Chờ thanh toán",
    cls: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  PENDING_PAYMENT: {
    label: "Chờ thanh toán",
    cls: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
  CANCELLED: {
    label: "Đã hủy",
    cls: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
  },
  EXPIRED: {
    label: "Hết hạn giữ chỗ",
    cls: "bg-surface-muted text-ink-muted border-border-subtle",
  },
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

  const countByTab = {
    ALL: bookings.length,
    PENDING: bookings.filter((b) => b.status === "PENDING" || b.status === "PENDING_PAYMENT").length,
    CONFIRMED: bookings.filter((b) => b.status === "CONFIRMED").length,
    CANCELLED: bookings.filter((b) => b.status === "CANCELLED" || b.status === "EXPIRED").length,
  };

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
    <div className="min-h-[80vh] bg-page pb-16">
      <section className="relative pt-28 pb-10 bg-linear-to-br from-forest to-emerald text-white shadow-[0_8px_24px_rgba(14,36,31,0.14)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Breadcrumb
              items={[
                { label: "Trang chủ", to: "/home" },
                { label: "Lịch đặt của tôi" },
              ]}
            />
            <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white">
              Lịch đặt của tôi
            </h1>
            <p className="mt-1 font-body text-sm text-light-green">
              Theo dõi trạng thái thanh toán, hủy lịch trước giờ đá hoặc đánh giá trải nghiệm sân.
            </p>
          </div>
          <Button variant="gold" to="/fields" className="shrink-0">
            <Plus className="w-4 h-4" />
            <span>Đặt sân mới</span>
          </Button>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 space-y-6">
        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-sm font-medium border ${
              feedback.type === "success"
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                : "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer inline-flex items-center gap-2 ${
                  active
                    ? "bg-emerald text-white shadow-xs"
                    : "bg-surface text-ink border border-border-subtle hover:border-accent"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-surface-muted text-ink-muted"
                  }`}
                >
                  {countByTab[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-surface rounded-2xl border border-border-subtle p-12 text-center text-sm text-ink-muted">
            Đang tải lịch sử đặt sân...
          </div>
        ) : error ? (
          <div className="bg-rose-500/12 rounded-2xl border border-rose-500/25 p-6 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-surface rounded-2xl border border-border-subtle p-12 text-center space-y-4">
            <p className="text-sm font-medium text-ink-muted">
              Chưa có đơn đặt sân nào trong mục này.
            </p>
            <Button size="sm" to="/fields">
              Khám phá sân bóng ngay
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const badge = STATUS_BADGE[booking.status] || {
                label: booking.status,
                cls: "bg-surface-muted text-ink-muted border-border-subtle",
              };
              return (
                <article
                  key={booking.id}
                  className="bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 shadow-xs flex flex-col md:flex-row gap-5 transition-colors hover:border-accent/60"
                >
                  <img
                    src={booking.fieldCoverImage || FALLBACK_FIELD_IMAGE}
                    alt={booking.fieldName}
                    onError={handleFieldImageError}
                    className="w-full md:w-52 aspect-16/10 object-cover rounded-xl bg-surface-muted shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-accent bg-surface-muted px-2.5 py-1 rounded-lg border border-border-subtle">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <h2 className="font-heading text-xl sm:text-2xl font-bold uppercase tracking-wide text-heading truncate">
                      {booking.fieldName}
                    </h2>
                    <p className="text-xs text-ink-muted flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="truncate">{booking.fieldAddress}</span>
                    </p>

                    <div className="flex flex-wrap gap-4 pt-1 text-xs text-ink font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-accent" />
                        {booking.bookingDate}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        {booking.startTime} - {booking.endTime}
                      </span>
                      <span className="text-ink-muted">
                        {booking.subFieldName} ({booking.fieldType})
                      </span>
                    </div>
                  </div>

                  <div className="md:w-56 flex flex-col justify-between items-start md:items-end border-t md:border-t-0 md:border-l border-border-subtle pt-4 md:pt-0 md:pl-5 gap-3">
                    <div className="md:text-right">
                      <p className="text-[11px] text-ink-muted">Tổng tiền sân</p>
                      <p className="font-heading text-2xl font-bold text-accent tabular-nums">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                      <p className="text-[11px] text-ink-muted tabular-nums">
                        Đã trả: {formatCurrency(booking.paidAmount)} • {booking.paymentMethod}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {booking.canCancel && (
                        <Button
                          variant="dangerOutline"
                          size="xs"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Hủy đặt sân</span>
                        </Button>
                      )}
                      {booking.canReview && !booking.hasReviewed && (
                        <Button size="xs" onClick={() => setReviewTarget(booking)}>
                          <Star className="w-3.5 h-3.5" />
                          <span>Đánh giá sân</span>
                        </Button>
                      )}
                      {booking.hasReviewed && (
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border border-emerald-500/25 px-2.5 py-1 rounded-lg">
                          Đã đánh giá
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading">
              Đánh giá {reviewTarget.fieldName}
            </h3>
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
                      star <= rating
                        ? "fill-champagne text-champagne"
                        : "text-ink-muted/35"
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
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setReviewTarget(null)}>
                Đóng
              </Button>
              <Button type="submit" size="sm" disabled={submittingReview}>
                {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmCancel}
            className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading">
              Xác nhận hủy đơn {cancelTarget.bookingCode}
            </h3>
            <p className="text-xs text-ink-muted">
              Khung giờ đã đặt sẽ được mở lại cho người chơi khác.
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Lý do hủy sân (không bắt buộc)"
              className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setCancelTarget(null)}>
                Giữ lại
              </Button>
              <Button type="submit" variant="danger" size="sm" disabled={submittingCancel}>
                {submittingCancel ? "Đang hủy..." : "Xác nhận hủy"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
