import { useEffect, useState } from "react";
import { Eye, EyeOff, Mail, MessageSquare, Star, Trash2 } from "lucide-react";
import {
  deleteAdminReview,
  getAdminInquiries,
  getAdminNewsletter,
  getAdminReviews,
  toggleAdminReviewVisibility,
  updateAdminInquiry,
} from "../../services/management-api";
import CustomSelect from "../../components/ui/custom-select";
import ConfirmDialog from "../../components/ui/confirm-dialog";

const INQUIRY_STATUS_OPTIONS = [
  { value: "NEW", label: "NEW (Mới)", dotClass: "bg-amber-500" },
  { value: "IN_PROGRESS", label: "IN_PROGRESS (Đang xử lý)", dotClass: "bg-sky-500" },
  { value: "RESOLVED", label: "RESOLVED (Đã xong)", dotClass: "bg-emerald-500" },
  { value: "REJECTED", label: "REJECTED (Từ chối)", dotClass: "bg-rose-500" },
];

export default function AdminOperationsPage() {
  const [tab, setTab] = useState("reviews");
  const [reviews, setReviews] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteReviewId, setDeleteReviewId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([getAdminReviews(), getAdminInquiries(), getAdminNewsletter()])
      .then(([revRes, inqRes, newsRes]) => {
        if (!active) return;
        setReviews(Array.isArray(revRes) ? revRes : revRes?.items || []);
        setInquiries(Array.isArray(inqRes) ? inqRes : inqRes?.items || []);
        setSubscribers(Array.isArray(newsRes) ? newsRes : newsRes?.items || []);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", text: err?.message || "Không tải được dữ liệu kiểm duyệt." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleReview = async (review) => {
    try {
      const updated = await toggleAdminReviewVisibility(review.id, !review.isVisible);
      setReviews((prev) => prev.map((r) => (r.id === review.id ? updated : r)));
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể đổi trạng thái đánh giá." });
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!deleteReviewId) return;
    setDeleting(true);
    try {
      await deleteAdminReview(deleteReviewId);
      setReviews((prev) => prev.filter((r) => r.id !== deleteReviewId));
      setDeleteReviewId(null);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể xóa đánh giá." });
    } finally {
      setDeleting(false);
    }
  };

  const handleInquiryStatus = async (inquiry, status) => {
    try {
      const updated = await updateAdminInquiry(inquiry.id, { status, adminNote: inquiry.adminNote || "" });
      setInquiries((prev) => prev.map((item) => (item.id === inquiry.id ? updated : item)));
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể cập nhật liên hệ." });
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
              : "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { key: "reviews", label: `Đánh giá (${reviews.length})`, icon: Star },
          { key: "inquiries", label: `Liên hệ (${inquiries.length})`, icon: MessageSquare },
          { key: "newsletter", label: `Newsletter (${subscribers.length})`, icon: Mail },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition ${
                tab === item.key
                  ? "bg-emerald text-white"
                  : "bg-surface text-ink border border-border-subtle hover:border-accent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-surface rounded-2xl border border-border-subtle p-10 text-center text-xs text-ink-muted">
          Đang tải dữ liệu...
        </div>
      ) : tab === "reviews" ? (
        <div className="bg-surface rounded-2xl border border-border-subtle divide-y divide-border-subtle/60 overflow-hidden">
          {reviews.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">Chưa có đánh giá nào.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-heading">{r.userName || r.authorName || "Người chơi"}</span>
                    <span className="text-amber-500 font-bold">★ {r.rating}</span>
                    <span className="text-ink-muted">• {r.fieldName}</span>
                    {!r.isVisible && (
                      <span className="px-2 py-0.5 rounded-full bg-surface-muted border border-border-subtle text-ink-muted text-[10px] font-semibold">
                        Đang ẩn
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink">{r.comment}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleReview(r)}
                    className="px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-heading text-xs font-semibold inline-flex items-center gap-1 hover:border-accent cursor-pointer"
                  >
                    {r.isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {r.isVisible ? "Ẩn" : "Hiện"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteReviewId(r.id)}
                    className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === "inquiries" ? (
        <div className="bg-surface rounded-2xl border border-border-subtle divide-y divide-border-subtle/60">
          {inquiries.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">Chưa có yêu cầu liên hệ nào.</p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-heading">{inq.fullName}</span>
                    <span className="text-ink-muted">{inq.phone}</span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-muted border border-border-subtle text-accent text-[10px] font-semibold">
                      {inq.senderRole}
                    </span>
                  </div>
                  <p className="text-xs text-ink">{inq.message}</p>
                </div>
                <CustomSelect
                  size="sm"
                  align="right"
                  ariaLabel={`Trạng thái liên hệ của ${inq.fullName}`}
                  value={inq.status}
                  onChange={(status) => handleInquiryStatus(inq, status)}
                  options={INQUIRY_STATUS_OPTIONS}
                  minWidthClass="min-w-[205px]"
                  className="shrink-0"
                />
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="bg-surface rounded-2xl border border-border-subtle divide-y divide-border-subtle/60 overflow-hidden">
          {subscribers.length === 0 ? (
            <p className="p-8 text-center text-xs text-ink-muted">Chưa có email đăng ký nhận tin.</p>
          ) : (
            subscribers.map((sub) => (
              <div key={sub.id || sub.email} className="px-4 sm:px-5 py-3.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-heading">{sub.email}</span>
                <span className="text-ink-muted">
                  {sub.createdAt ? new Date(sub.createdAt).toLocaleString("vi-VN") : "Đã đăng ký"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
      <ConfirmDialog
        isOpen={Boolean(deleteReviewId)}
        title="Xóa đánh giá"
        message="Bạn chắc chắn muốn xóa vĩnh viễn đánh giá này khỏi hệ thống?"
        confirmLabel="Xác nhận xóa"
        loading={deleting}
        onConfirm={handleConfirmDeleteReview}
        onCancel={() => setDeleteReviewId(null)}
      />
    </div>
  );
}
