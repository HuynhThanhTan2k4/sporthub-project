import { useCallback, useEffect, useState } from "react";
import { Building2, CalendarCheck2, DollarSign, Plus, Settings2 } from "lucide-react";
import {
  cancelOwnerBooking,
  getOwnerBookings,
  getOwnerDashboard,
  getOwnerFields,
  reconcileOwnerBookingPayment,
} from "../../services/management-api";
import { FALLBACK_FIELD_IMAGE, handleFieldImageError } from "../../utils/image-utils";
import BookingsTablePanel from "../admin/components/bookings-table-panel";
import FieldWorkbenchModal from "../admin/components/field-workbench-modal";

function formatMoney(v) {
  return `${new Intl.NumberFormat("vi-VN").format(Number(v || 0))}đ`;
}

export default function OwnerPortalPage({ section = "overview" }) {
  const [dashboard, setDashboard] = useState(null);
  const [fields, setFields] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalFieldId, setModalFieldId] = useState(undefined);
  const [feedback, setFeedback] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [dashRes, fieldsRes, bookingsRes] = await Promise.all([
        getOwnerDashboard(),
        getOwnerFields(),
        getOwnerBookings({ q: searchQuery, status: statusFilter }),
      ]);
      setDashboard(dashRes);
      setFields(Array.isArray(fieldsRes) ? fieldsRes : fieldsRes?.items || []);
      setBookings(Array.isArray(bookingsRes) ? bookingsRes : bookingsRes?.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không tải được dữ liệu chủ sân." });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getOwnerDashboard(),
      getOwnerFields(),
      getOwnerBookings({ q: searchQuery, status: statusFilter }),
    ])
      .then(([dashRes, fieldsRes, bookingsRes]) => {
        if (!active) return;
        setDashboard(dashRes);
        setFields(Array.isArray(fieldsRes) ? fieldsRes : fieldsRes?.items || []);
        setBookings(Array.isArray(bookingsRes) ? bookingsRes : bookingsRes?.items || []);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", text: err?.message || "Không tải được dữ liệu chủ sân." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, statusFilter]);

  const handleReconcile = async (booking, payload) => {
    await reconcileOwnerBookingPayment(booking.id, payload);
    setFeedback({ type: "success", text: `Đã xác nhận thanh toán đơn ${booking.bookingCode}.` });
    loadAll();
  };

  const handleCancel = async (booking, reason) => {
    await cancelOwnerBooking(booking.id, reason);
    setFeedback({ type: "success", text: `Đã hủy đơn ${booking.bookingCode}.` });
    loadAll();
  };

  const kpis = dashboard?.kpis || {};

  return (
    <div className="space-y-6">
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

      {section === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-surface rounded-2xl border border-border-subtle border-t-4 border-t-emerald p-5 sm:p-6 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              <span>Doanh thu cụm sân</span>
              <DollarSign className="w-4 h-4 text-accent" />
            </div>
            <p className="font-heading text-3xl font-bold text-heading tabular-nums leading-none">
              {formatMoney(kpis.totalConfirmedRevenue)}
            </p>
            <p className="text-xs text-ink-muted">Đã thu: {formatMoney(kpis.totalCollectedRevenue)}</p>
          </div>
          <div className="bg-surface rounded-2xl border border-border-subtle border-t-4 border-t-gold p-5 sm:p-6 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              <span>Đơn đã xác nhận</span>
              <CalendarCheck2 className="w-4 h-4 text-gold" />
            </div>
            <p className="font-heading text-3xl font-bold text-heading tabular-nums leading-none">
              {kpis.confirmedBookingsCount ?? 0}
            </p>
            <p className="text-xs text-ink-muted">Chờ thanh toán: {kpis.pendingBookingsCount ?? 0}</p>
          </div>
          <div className="bg-surface rounded-2xl border border-border-subtle border-t-4 border-t-forest p-5 sm:p-6 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              <span>Cụm sân của tôi</span>
              <Building2 className="w-4 h-4 text-accent" />
            </div>
            <p className="font-heading text-3xl font-bold text-heading tabular-nums leading-none">
              {fields.length}
            </p>
            <p className="text-xs text-ink-muted">Quản lý sân con & khung giá 90p</p>
          </div>
        </div>
      )}

      {(section === "overview" || section === "fields") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-heading">
              Cụm sân thuộc quyền quản lý
            </h2>
            <button
              type="button"
              onClick={() => setModalFieldId(null)}
              className="h-10 px-4 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              Thêm cụm sân
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div
                key={f.id}
                className="bg-surface rounded-2xl border border-border-subtle p-4 flex gap-4 items-center shadow-xs hover:border-accent/60 transition-colors"
              >
                <img
                  src={f.coverImage || FALLBACK_FIELD_IMAGE}
                  alt={f.name}
                  onError={handleFieldImageError}
                  className="w-24 h-20 rounded-xl object-cover bg-surface-muted shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="font-heading text-lg font-bold uppercase text-heading truncate">
                    {f.name}
                  </h3>
                  <p className="text-xs text-ink-muted truncate">{f.fullAddress || f.streetAddress}</p>
                  <p className="text-xs font-semibold text-accent">
                    {f.subFieldsCount ?? 0} sân con • {f.pricingRulesCount ?? 0} khung giá
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalFieldId(f.id)}
                  className="px-3 py-2 rounded-xl bg-surface-muted border border-border-subtle text-heading text-xs font-semibold hover:border-accent inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Settings2 className="w-3.5 h-3.5 text-accent" />
                  Cấu hình
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {(section === "overview" || section === "bookings") && (
        <div className="space-y-3">
          <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-heading">
            Lịch đặt & Đối soát thanh toán
          </h2>
          <BookingsTablePanel
            bookings={bookings}
            loading={loading}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            onReconcile={handleReconcile}
            onCancel={handleCancel}
          />
        </div>
      )}

      {modalFieldId !== undefined && (
        <FieldWorkbenchModal
          fieldId={modalFieldId}
          mode="owner"
          onClose={() => setModalFieldId(undefined)}
          onSaved={loadAll}
        />
      )}
    </div>
  );
}
