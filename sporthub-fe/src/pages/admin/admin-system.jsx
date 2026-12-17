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
          className={`p-3 rounded-xl text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm text-[#0f291e]">
          <Settings className="w-4 h-4 text-emerald-700" />
          <h2>Cấu hình VietQR & Chính sách đặt sân</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Tên ngân hàng</label>
            <input
              type="text"
              value={settings["payment.bank_name"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.bank_name": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Mã BIN VietQR Napas</label>
            <input
              type="text"
              value={settings["payment.bank_bin"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.bank_bin": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Số tài khoản nhận cọc</label>
            <input
              type="text"
              value={settings["payment.account_no"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.account_no": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Tên chủ tài khoản</label>
            <input
              type="text"
              value={settings["payment.account_name"] || ""}
              onChange={(e) => setSettings({ ...settings, "payment.account_name": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Thời gian giữ chỗ (giây)</label>
            <input
              type="number"
              min={30}
              max={1800}
              value={settings["booking.hold_seconds"] || "180"}
              onChange={(e) => setSettings({ ...settings, "booking.hold_seconds": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Hủy trước giờ đá (phút)</label>
            <input
              type="number"
              min={0}
              max={1440}
              value={settings["booking.cancel_before_minutes"] || "120"}
              onChange={(e) => setSettings({ ...settings, "booking.cancel_before_minutes": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Hotline hỗ trợ</label>
            <input
              type="text"
              value={settings["platform.hotline"] || ""}
              onChange={(e) => setSettings({ ...settings, "platform.hotline": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Email liên hệ</label>
            <input
              type="email"
              value={settings["platform.email"] || ""}
              onChange={(e) => setSettings({ ...settings, "platform.email": e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0b3b2d] cursor-pointer disabled:opacity-60"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? "Đang lưu..." : "Lưu cấu hình"}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm text-[#0f291e]">
          <History className="w-4 h-4 text-emerald-700" />
          <h2>Nhật ký thao tác quản trị (Audit Logs)</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fbf9] border-b border-emerald-100 text-[#4a6357] uppercase">
              <tr>
                <th className="px-3 py-2.5 font-bold">Thời gian</th>
                <th className="px-3 py-2.5 font-bold">Người thực hiện</th>
                <th className="px-3 py-2.5 font-bold">Hành động</th>
                <th className="px-3 py-2.5 font-bold">Đối tượng</th>
                <th className="px-3 py-2.5 font-bold">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-[#4a6357]">
                    Chưa có nhật ký thao tác nào.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 text-[#4a6357] whitespace-nowrap">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString("vi-VN") : "—"}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-[#0f291e]">
                      {log.actorUsername}
                      {log.actorRole ? (
                        <span className="ml-1.5 text-[10px] font-medium text-[#4a6357]">({log.actorRole})</span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-emerald-800">{log.action}</td>
                    <td className="px-3 py-2.5">
                      {log.entityType} #{log.entityId}
                    </td>
                    <td className="px-3 py-2.5 text-[#4a6357] max-w-xs truncate">{log.summary}</td>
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
