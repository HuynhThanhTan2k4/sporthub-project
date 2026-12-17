import { useCallback, useEffect, useState } from "react";
import {
  cancelAdminBooking,
  downloadAdminCsv,
  expireOverdueAdminBookings,
  getAdminBookings,
  reconcileAdminBookingPayment,
} from "../../services/management-api";
import BookingsTablePanel from "./components/bookings-table-panel";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState(null);

  const loadBookings = useCallback(async () => {
    try {
      const res = await getAdminBookings({ q: searchQuery, status: statusFilter });
      setBookings(Array.isArray(res) ? res : res?.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không tải được danh sách đơn đặt." });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    let active = true;
    getAdminBookings({ q: searchQuery, status: statusFilter })
      .then((res) => {
        if (active) setBookings(Array.isArray(res) ? res : res?.items || []);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", text: err?.message || "Không tải được danh sách đơn đặt." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, statusFilter]);

  const handleReconcile = async (booking, payload) => {
    await reconcileAdminBookingPayment(booking.id, payload);
    setFeedback({ type: "success", text: `Đã đối soát thanh toán cho đơn ${booking.bookingCode}.` });
    loadBookings();
  };

  const handleCancel = async (booking, reason) => {
    await cancelAdminBooking(booking.id, reason);
    setFeedback({ type: "success", text: `Đã hủy đơn ${booking.bookingCode}.` });
    loadBookings();
  };

  const handleExpireOverdue = async () => {
    const res = await expireOverdueAdminBookings();
    setFeedback({
      type: "success",
      text: `Đã quét và đóng ${res?.expiredCount ?? 0} đơn giữ chỗ quá hạn.`,
    });
    loadBookings();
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

      <BookingsTablePanel
        bookings={bookings}
        loading={loading}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onReconcile={handleReconcile}
        onCancel={handleCancel}
        onExpireOverdue={handleExpireOverdue}
        onExportCsv={() =>
          downloadAdminCsv("bookings", { q: searchQuery, status: statusFilter }, "sporthub-bookings.csv")
        }
      />
    </div>
  );
}
