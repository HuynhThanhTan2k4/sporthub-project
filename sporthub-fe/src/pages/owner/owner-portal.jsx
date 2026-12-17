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
          className={`p-3 rounded-xl text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {section === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#4a6357]">
              <span>Doanh thu cụm sân</span>
              <DollarSign className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-2xl font-extrabold text-[#0f291e]">
              {formatMoney(kpis.totalConfirmedRevenue)}
            </p>
            <p className="text-xs text-[#4a6357]">Đã thu: {formatMoney(kpis.totalCollectedRevenue)}</p>
          </div>
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#4a6357]">
              <span>Đơn đã xác nhận</span>
              <CalendarCheck2 className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-extrabold text-[#0f291e]">
              {kpis.confirmedBookingsCount ?? 0}
            </p>
            <p className="text-xs text-[#4a6357]">Chờ thanh toán: {kpis.pendingBookingsCount ?? 0}</p>
          </div>
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#4a6357]">
              <span>Cụm sân của tôi</span>
              <Building2 className="w-4 h-4 text-teal-700" />
            </div>
            <p className="text-2xl font-extrabold text-[#0f291e]">{fields.length}</p>
            <p className="text-xs text-[#4a6357]">Quản lý sân con & khung giá 90p</p>
          </div>
        </div>
      )}

      {(section === "overview" || section === "fields") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0f291e]">Cụm sân thuộc quyền quản lý</h2>
            <button
              type="button"
              onClick={() => setModalFieldId(null)}
              className="px-4 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0b3b2d] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Thêm cụm sân
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div
                key={f.id}
                className="bg-white rounded-2xl border border-emerald-100 p-4 flex gap-4 items-center shadow-xs"
              >
                <img
                  src={f.coverImage || FALLBACK_FIELD_IMAGE}
                  alt={f.name}
                  onError={handleFieldImageError}
                  className="w-24 h-20 rounded-xl object-cover bg-emerald-50 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="font-bold text-sm text-[#0f291e] truncate">{f.name}</h3>
                  <p className="text-xs text-[#4a6357] truncate">{f.fullAddress || f.streetAddress}</p>
                  <p className="text-xs font-semibold text-[#0f4c3a]">
                    {f.subFieldsCount ?? 0} sân con • {f.pricingRulesCount ?? 0} khung giá
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalFieldId(f.id)}
                  className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Cấu hình
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {(section === "overview" || section === "bookings") && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#0f291e]">Lịch đặt & Đối soát thanh toán</h2>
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
