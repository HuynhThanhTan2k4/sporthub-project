import { useState } from "react";
import { CheckCircle2, Clock, Download, Search, XCircle } from "lucide-react";
import CustomSelect from "../../../components/ui/custom-select";

const BOOKING_STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "PENDING", label: "Chờ thanh toán", dotClass: "bg-amber-500" },
  { value: "CONFIRMED", label: "Đã xác nhận", dotClass: "bg-emerald-500" },
  { value: "CANCELLED", label: "Đã hủy", dotClass: "bg-rose-500" },
  { value: "EXPIRED", label: "Hết hạn", dotClass: "bg-slate-400" },
];

function formatMoney(v) {
  return `${new Intl.NumberFormat("vi-VN").format(Number(v || 0))}đ`;
}

export default function BookingsTablePanel({
  bookings = [],
  loading = false,
  statusFilter = "",
  onStatusFilterChange,
  searchQuery = "",
  onSearchQueryChange,
  onReconcile,
  onCancel,
  onExpireOverdue,
  onExportCsv,
}) {
  const [busyId, setBusyId] = useState(null);

  const handleConfirmPaid = async (booking) => {
    setBusyId(booking.id);
    try {
      await onReconcile?.(booking, {
        paidAmount: booking.totalAmount,
        paymentStatus: "PAID",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelClick = async (booking) => {
    setBusyId(booking.id);
    try {
      await onCancel?.(booking, "Hủy bởi quản lý vận hành");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface rounded-2xl border border-border-subtle p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange?.(e.target.value)}
              placeholder="Tìm mã đơn, tên khách, SĐT..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink placeholder:text-ink-muted/65 focus:outline-none focus:border-accent"
            />
          </div>

          <CustomSelect
            ariaLabel="Lọc trạng thái đơn"
            value={statusFilter}
            onChange={(val) => onStatusFilterChange?.(val)}
            options={BOOKING_STATUS_OPTIONS}
            minWidthClass="min-w-[185px]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {onExpireOverdue && (
            <button
              type="button"
              onClick={onExpireOverdue}
              className="h-10 px-3.5 rounded-xl border border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-amber-500/20 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              Quét đơn hết hạn
            </button>
          )}
          {onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              className="h-10 px-3.5 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Xuất CSV
            </button>
          )}
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-subtle overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-ink-muted uppercase text-xs">
              <tr>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Mã đơn</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Khách hàng</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Sân & Khung giờ</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Thanh toán</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Trạng thái</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    Đang tải danh sách đơn đặt sân...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    Chưa có đơn đặt sân nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="px-4 sm:px-5 py-3.5 font-mono text-xs font-bold text-accent">
                      {b.bookingCode}
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <p className="font-semibold text-heading">{b.customerName}</p>
                      <p className="text-xs text-ink-muted">{b.customerPhone}</p>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <p className="font-semibold text-heading">
                        {b.fieldName} • {b.subFieldName}
                      </p>
                      <p className="text-xs text-ink-muted font-mono">
                        {b.bookingDate} ({b.startTime} - {b.endTime})
                      </p>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 tabular-nums">
                      <p className="font-bold text-accent">{formatMoney(b.totalAmount)}</p>
                      <p className="text-xs text-ink-muted">
                        Đã thu: {formatMoney(b.paidAmount)} ({b.paymentStatus})
                      </p>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface-muted border border-border-subtle text-heading">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      {b.status !== "CANCELLED" &&
                        b.status !== "EXPIRED" &&
                        b.paymentStatus !== "PAID" && (
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleConfirmPaid(b)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Xác nhận đủ
                          </button>
                        )}
                      {b.status !== "CANCELLED" && b.status !== "EXPIRED" && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleCancelClick(b)}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/12 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Hủy
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
