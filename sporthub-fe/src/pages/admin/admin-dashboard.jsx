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
      <div className="bg-surface rounded-2xl border border-border-subtle p-10 text-center text-sm text-ink-muted">
        Đang tải số liệu thống kê thực từ hệ thống...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-500/12 rounded-2xl border border-rose-500/25 p-6 text-sm text-rose-700 dark:text-rose-300">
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
      borderTop: "border-t-emerald",
      tone: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Đơn đã xác nhận",
      value: kpis.confirmedBookingsCount ?? 0,
      sub: `Chờ thanh toán: ${kpis.pendingBookingsCount ?? 0} • Hủy: ${kpis.cancelledBookingsCount ?? 0}`,
      icon: CalendarCheck2,
      borderTop: "border-t-gold",
      tone: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
    },
    {
      label: "Cụm sân hoạt động",
      value: kpis.activeFieldsCount ?? 0,
      sub: `Tổng tài khoản: ${kpis.totalUsersCount ?? 0}`,
      icon: Building2,
      borderTop: "border-t-forest",
      tone: "bg-surface-muted text-accent",
    },
    {
      label: "Chờ duyệt & Liên hệ",
      value: `${kpis.pendingOwnersCount ?? 0} chủ sân`,
      sub: `Liên hệ mới: ${kpis.newInquiriesCount ?? 0}`,
      icon: kpis.pendingOwnersCount > 0 ? Users : MessageSquareWarning,
      borderTop: "border-t-rose-500",
      tone: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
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
              className={`bg-surface rounded-2xl border border-border-subtle border-t-4 ${card.borderTop} p-5 sm:p-6 shadow-xs space-y-2`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-muted">{card.label}</span>
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.tone}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="font-heading text-3xl font-bold text-heading tabular-nums leading-none">
                {card.value}
              </p>
              <p className="text-xs text-ink-muted">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Golden-Ratio 7:5 Analytical Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
            Doanh thu theo ngày
          </h2>
          {revenueByDay.length === 0 ? (
            <p className="text-xs text-ink-muted py-8 text-center">Chưa có dữ liệu doanh thu.</p>
          ) : (
            <div className="space-y-3.5">
              {revenueByDay.map((row) => {
                const widthPct = Math.max(4, Math.round((Number(row.revenue || 0) / maxDayRev) * 100));
                return (
                  <div key={row.date} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-ink font-mono">{row.date}</span>
                      <span className="font-bold text-accent tabular-nums">
                        {formatMoney(row.revenue)} ({row.bookingsCount} đơn)
                      </span>
                    </div>
                    <div className="h-3 bg-surface-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald dark:bg-accent rounded-full transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
            Tỷ trọng theo loại sân
          </h2>
          {fieldTypes.length === 0 ? (
            <p className="text-xs text-ink-muted">Chưa có dữ liệu đặt sân.</p>
          ) : (
            <div className="space-y-3">
              {fieldTypes.map((ft) => (
                <div
                  key={ft.fieldType}
                  className="p-3.5 rounded-xl bg-surface-muted/70 border border-border-subtle flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-heading">{ft.fieldType}</p>
                    <p className="text-ink-muted">{ft.bookingsCount} lượt đặt</p>
                  </div>
                  <span className="font-heading text-lg font-bold text-accent tabular-nums">
                    {formatMoney(ft.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-heading">
          Top cụm sân doanh thu cao
        </h2>
        {topFields.length === 0 ? (
          <p className="text-xs text-ink-muted">Chưa có dữ liệu xếp hạng sân.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 border-b border-border-subtle text-ink-muted uppercase text-xs">
                <tr>
                  <th className="px-4 sm:px-5 py-3 font-bold">Tên sân</th>
                  <th className="px-4 sm:px-5 py-3 font-bold">Khu vực</th>
                  <th className="px-4 sm:px-5 py-3 font-bold">Lượt đặt</th>
                  <th className="px-4 sm:px-5 py-3 font-bold text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {topFields.map((tf) => (
                  <tr key={tf.fieldId} className="hover:bg-surface-muted/40">
                    <td className="px-4 sm:px-5 py-3.5 font-semibold text-heading">{tf.fieldName}</td>
                    <td className="px-4 sm:px-5 py-3.5 text-ink-muted">{tf.ward}</td>
                    <td className="px-4 sm:px-5 py-3.5 font-medium text-ink tabular-nums">
                      {tf.bookingsCount}
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-right font-bold text-accent tabular-nums">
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
