import { useState } from "react";
import { CheckCircle2, Clock, Download, Search, XCircle } from "lucide-react";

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
      <div className="bg-white rounded-2xl border border-emerald-100 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange?.(e.target.value)}
              placeholder="Tìm mã đơn, tên khách, SĐT..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-emerald-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange?.(e.target.value)}
            className="px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="PENDING">Chờ thanh toán</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="CANCELLED">Đã hủy</option>
            <option value="EXPIRED">Hết hạn</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {onExpireOverdue && (
            <button
              type="button"
              onClick={onExpireOverdue}
              className="px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-amber-100 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              Quét đơn hết hạn
            </button>
          )}
          {onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              className="px-3 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0b3b2d] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Xuất CSV
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fbf9] border-b border-emerald-100 text-[#4a6357] uppercase">
              <tr>
                <th className="px-4 py-3 font-bold">Mã đơn</th>
                <th className="px-4 py-3 font-bold">Khách hàng</th>
                <th className="px-4 py-3 font-bold">Sân & Khung giờ</th>
                <th className="px-4 py-3 font-bold">Thanh toán</th>
                <th className="px-4 py-3 font-bold">Trạng thái</th>
                <th className="px-4 py-3 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#4a6357]">
                    Đang tải danh sách đơn đặt sân...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#4a6357]">
                    Chưa có đơn đặt sân nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-emerald-50/30">
                    <td className="px-4 py-3 font-mono font-bold text-emerald-900">{b.bookingCode}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0f291e]">{b.customerName}</p>
                      <p className="text-[#4a6357]">{b.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0f291e]">
                        {b.fieldName} • {b.subFieldName}
                      </p>
                      <p className="text-[#4a6357]">
                        {b.bookingDate} ({b.startTime} - {b.endTime})
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0f4c3a]">{formatMoney(b.totalAmount)}</p>
                      <p className="text-[#4a6357]">
                        Đã thu: {formatMoney(b.paidAmount)} ({b.paymentStatus})
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {b.status !== "CANCELLED" && b.status !== "EXPIRED" && b.paymentStatus !== "PAID" && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleConfirmPaid(b)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 font-semibold hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
