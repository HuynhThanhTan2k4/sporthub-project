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

export default function AdminOperationsPage() {
  const [tab, setTab] = useState("reviews");
  const [reviews, setReviews] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Xóa vĩnh viễn đánh giá này?")) return;
    try {
      await deleteAdminReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể xóa đánh giá." });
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
          className={`p-3 rounded-xl text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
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
                  ? "bg-[#0f4c3a] text-white"
                  : "bg-white text-[#1b3a2d] border border-emerald-100 hover:bg-emerald-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-emerald-100 p-10 text-center text-xs text-[#4a6357]">
          Đang tải dữ liệu...
        </div>
      ) : tab === "reviews" ? (
        <div className="bg-white rounded-2xl border border-emerald-100 divide-y divide-emerald-50 overflow-hidden">
          {reviews.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#4a6357]">Chưa có đánh giá nào.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-[#0f291e]">{r.userName || r.authorName || "Người chơi"}</span>
                    <span className="text-amber-500 font-bold">★ {r.rating}</span>
                    <span className="text-[#4a6357]">• {r.fieldName}</span>
                    {!r.isVisible && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-semibold">
                        Đang ẩn
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#1b3a2d]">{r.comment}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleReview(r)}
                    className="px-3 py-1.5 rounded-lg border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1 hover:bg-emerald-50 cursor-pointer"
                  >
                    {r.isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {r.isVisible ? "Ẩn" : "Hiện"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(r.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === "inquiries" ? (
        <div className="bg-white rounded-2xl border border-emerald-100 divide-y divide-emerald-50 overflow-hidden">
          {inquiries.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#4a6357]">Chưa có yêu cầu liên hệ nào.</p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-[#0f291e]">{inq.fullName}</span>
                    <span className="text-[#4a6357]">{inq.phone}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                      {inq.senderRole}
                    </span>
                  </div>
                  <p className="text-xs text-[#1b3a2d]">{inq.message}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={(e) => handleInquiryStatus(inq, e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200 text-xs font-semibold bg-white shrink-0"
                >
                  <option value="NEW">NEW (Mới)</option>
                  <option value="IN_PROGRESS">IN_PROGRESS (Đang xử lý)</option>
                  <option value="RESOLVED">RESOLVED (Đã xong)</option>
                  <option value="REJECTED">REJECTED (Từ chối)</option>
                </select>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-emerald-100 divide-y divide-emerald-50 overflow-hidden">
          {subscribers.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#4a6357]">Chưa có email đăng ký nhận tin.</p>
          ) : (
            subscribers.map((sub) => (
              <div key={sub.id || sub.email} className="px-4 py-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0f291e]">{sub.email}</span>
                <span className="text-[#4a6357]">
                  {sub.createdAt ? new Date(sub.createdAt).toLocaleString("vi-VN") : "Đã đăng ký"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
