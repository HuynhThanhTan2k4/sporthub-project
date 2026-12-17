import { useEffect, useState } from "react";
import { Building2, CalendarCheck2, DollarSign, MessageSquareWarning, Users } from "lucide-react";
import { getAdminDashboard } from "../../services/management-api";

function formatMoney(v) {
  return `${new Intl.NumberFormat("vi-VN").format(Number(v || 0))}đ`;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Không thể tải thống kê tổng quan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-100 p-10 text-center text-sm text-[#4a6357]">
        Đang tải số liệu thống kê thực từ hệ thống...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 rounded-2xl border border-rose-200 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const revenueByDay = data?.revenueByDay || [];
  const maxDayRev = Math.max(1, ...revenueByDay.map((d) => Number(d.revenue || 0)));
  const fieldTypes = data?.fieldTypeBreakdown || [];
  const topFields = data?.topFields || [];

  const cards = [
    {
      label: "Doanh thu xác nhận",
      value: formatMoney(kpis.totalConfirmedRevenue),
      sub: `Đã thực thu: ${formatMoney(kpis.totalCollectedRevenue)}`,
      icon: DollarSign,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Đơn đã xác nhận",
      value: kpis.confirmedBookingsCount ?? 0,
      sub: `Chờ thanh toán: ${kpis.pendingBookingsCount ?? 0} • Hủy: ${kpis.cancelledBookingsCount ?? 0}`,
      icon: CalendarCheck2,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Cụm sân hoạt động",
      value: kpis.activeFieldsCount ?? 0,
      sub: `Tổng tài khoản: ${kpis.totalUsersCount ?? 0}`,
      icon: Building2,
      tone: "bg-teal-50 text-teal-700",
    },
    {
      label: "Chờ duyệt & Liên hệ",
      value: `${kpis.pendingOwnersCount ?? 0} chủ sân`,
      sub: `Liên hệ mới: ${kpis.newInquiriesCount ?? 0}`,
      icon: kpis.pendingOwnersCount > 0 ? Users : MessageSquareWarning,
      tone: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4a6357]">{card.label}</span>
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.tone}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-extrabold text-[#0f291e]">{card.value}</p>
              <p className="text-xs text-[#4a6357]">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#0f291e]">Doanh thu theo ngày</h2>
          {revenueByDay.length === 0 ? (
            <p className="text-xs text-[#4a6357] py-8 text-center">Chưa có dữ liệu doanh thu.</p>
          ) : (
            <div className="space-y-3">
              {revenueByDay.map((row) => {
                const widthPct = Math.max(4, Math.round((Number(row.revenue || 0) / maxDayRev) * 100));
                return (
                  <div key={row.date} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#1b3a2d]">{row.date}</span>
                      <span className="font-bold text-[#0f4c3a]">
                        {formatMoney(row.revenue)} ({row.bookingsCount} đơn)
                      </span>
                    </div>
                    <div className="h-2.5 bg-emerald-50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0f4c3a] rounded-full"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#0f291e]">Tỷ trọng theo loại sân</h2>
          {fieldTypes.length === 0 ? (
            <p className="text-xs text-[#4a6357]">Chưa có dữ liệu đặt sân.</p>
          ) : (
            <div className="space-y-3">
              {fieldTypes.map((ft) => (
                <div
                  key={ft.fieldType}
                  className="p-3 rounded-xl bg-[#f8fbf9] border border-emerald-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0f291e]">{ft.fieldType}</p>
                    <p className="text-[#4a6357]">{ft.bookingsCount} lượt đặt</p>
                  </div>
                  <span className="font-bold text-[#0f4c3a]">{formatMoney(ft.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-[#0f291e]">Top cụm sân doanh thu cao</h2>
        {topFields.length === 0 ? (
          <p className="text-xs text-[#4a6357]">Chưa có dữ liệu xếp hạng sân.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fbf9] border-b border-emerald-100 text-[#4a6357] uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-bold">Tên sân</th>
                  <th className="px-4 py-2.5 font-bold">Khu vực</th>
                  <th className="px-4 py-2.5 font-bold">Lượt đặt</th>
                  <th className="px-4 py-2.5 font-bold text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {topFields.map((tf) => (
                  <tr key={tf.fieldId}>
                    <td className="px-4 py-2.5 font-semibold text-[#0f291e]">{tf.fieldName}</td>
                    <td className="px-4 py-2.5 text-[#4a6357]">{tf.ward}</td>
                    <td className="px-4 py-2.5 font-medium">{tf.bookingsCount}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-[#0f4c3a]">
                      {formatMoney(tf.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
