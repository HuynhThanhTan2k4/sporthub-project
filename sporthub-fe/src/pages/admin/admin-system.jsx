import { useEffect, useState } from "react";
import { History, Save, Settings } from "lucide-react";
import { getAdminAuditLogs, getAdminSettings, updateAdminSettings } from "../../services/management-api";

export default function AdminSystemPage() {
  const [settings, setSettings] = useState({
    "payment.bank_name": "",
    "payment.bank_bin": "970422",
    "payment.account_no": "",
    "payment.account_name": "",
    "booking.hold_seconds": "180",
    "booking.cancel_before_minutes": "120",
    "platform.hotline": "",
    "platform.email": "",
  });
  const [auditLogs, setAuditLogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    Promise.all([getAdminSettings(), getAdminAuditLogs({ size: 30 })])
      .then(([sRes, logsRes]) => {
        if (sRes && typeof sRes === "object") {
          setSettings((prev) => ({ ...prev, ...sRes }));
        }
        setAuditLogs(Array.isArray(logsRes) ? logsRes : logsRes?.items || []);
      })
      .catch((err) => {
        setFeedback({ type: "error", text: err?.message || "Không tải được cấu hình hệ thống." });
      });
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateAdminSettings(settings);
      setFeedback({ type: "success", text: "Đã lưu cấu hình thanh toán & hệ thống." });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể lưu cấu hình." });
    } finally {
      setSaving(false);
    }
  };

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

      <form
        onSubmit={handleSaveSettings}
        className="bg-surface rounded-2xl border border-border-subtle p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 font-heading text-lg font-bold uppercase tracking-wide text-heading">
          <Settings className="w-4 h-4 text-accent" />
          <h2>Cấu hình VietQR & Chính sách đặt sân</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Tên ngân hàng</label>
            <input
              type="text"
              value={settings["payment.bank_name"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.bank_name": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Mã BIN VietQR Napas</label>
            <input
              type="text"
              value={settings["payment.bank_bin"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.bank_bin": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Số tài khoản nhận cọc</label>
            <input
              type="text"
              value={settings["payment.account_no"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.account_no": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Tên chủ tài khoản</label>
            <input
              type="text"
              value={settings["payment.account_name"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.account_name": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Thời gian giữ chỗ (giây)</label>
            <input
              type="number"
              min={30}
              max={1800}
              value={settings["booking.hold_seconds"] || "180"}
              onChange={(e) => setSettings({ ...settings, "booking.hold_seconds": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Hủy trước giờ đá (phút)</label>
            <input
              type="number"
              min={0}
              max={1440}
              value={settings["booking.cancel_before_minutes"] || "120"}
              onChange={(e) =>
                setSettings({ ...settings, "booking.cancel_before_minutes": e.target.value })
              }
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Hotline hỗ trợ</label>
            <input
              type="text"
              value={settings["platform.hotline"] || ""}
              onChange={(e) => setSettings({ ...settings, "platform.hotline": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Email liên hệ</label>
            <input
              type="email"
              value={settings["platform.email"] || ""}
              onChange={(e) => setSettings({ ...settings, "platform.email": e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-10 px-5 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? "Đang lưu..." : "Lưu cấu hình"}
        </button>
      </form>

      <div className="bg-surface rounded-2xl border border-border-subtle p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 font-heading text-lg font-bold uppercase tracking-wide text-heading">
          <History className="w-4 h-4 text-accent" />
          <h2>Nhật ký thao tác quản trị (Audit Logs)</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-ink-muted uppercase text-xs">
              <tr>
                <th className="px-3 py-3 font-bold">Thời gian</th>
                <th className="px-3 py-3 font-bold">Người thực hiện</th>
                <th className="px-3 py-3 font-bold">Hành động</th>
                <th className="px-3 py-3 font-bold">Đối tượng</th>
                <th className="px-3 py-3 font-bold">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-ink-muted">
                    Chưa có nhật ký thao tác nào.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-muted/40">
                    <td className="px-3 py-3 text-xs text-ink-muted whitespace-nowrap font-mono">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString("vi-VN") : "—"}
                    </td>
                    <td className="px-3 py-3 font-semibold text-heading">
                      {log.actorUsername}
                      {log.actorRole ? (
                        <span className="ml-1.5 text-[10px] font-medium text-ink-muted">
                          ({log.actorRole})
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-accent">{log.action}</td>
                    <td className="px-3 py-3 text-xs text-ink">
                      {log.entityType} #{log.entityId}
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-muted max-w-xs truncate">
                      {log.summary}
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
