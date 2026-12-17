import { useCallback, useEffect, useState } from "react";
import { Download, Plus, Search, Settings2, Trash2 } from "lucide-react";
import {
  bulkUpdateAdminFieldStatus,
  deleteAdminField,
  downloadAdminCsv,
  getAdminFields,
} from "../../services/management-api";
import { FALLBACK_FIELD_IMAGE, handleFieldImageError } from "../../utils/image-utils";
import FieldWorkbenchModal from "./components/field-workbench-modal";

export default function AdminFieldsPage() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [modalFieldId, setModalFieldId] = useState(undefined);
  const [feedback, setFeedback] = useState(null);

  const loadFields = useCallback(async () => {
    try {
      const res = await getAdminFields({ q, status: statusFilter });
      setFields(Array.isArray(res) ? res : res?.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không tải được danh sách sân." });
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    let active = true;
    getAdminFields({ q, status: statusFilter })
      .then((res) => {
        if (active) setFields(Array.isArray(res) ? res : res?.items || []);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", text: err?.message || "Không tải được danh sách sân." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, statusFilter]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatus = async (status) => {
    if (selectedIds.length === 0) return;
    try {
      await bulkUpdateAdminFieldStatus(selectedIds, status);
      setSelectedIds([]);
      setFeedback({ type: "success", text: `Đã cập nhật trạng thái cho ${selectedIds.length} sân.` });
      loadFields();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể cập nhật hàng loạt." });
    }
  };

  const handleDeleteField = async (field) => {
    if (!window.confirm(`Xác nhận ngưng/xóa cụm sân "${field.name}"?`)) return;
    try {
      await deleteAdminField(field.id);
      loadFields();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể xóa sân." });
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

      <div className="bg-white rounded-2xl border border-emerald-100 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo tên sân, phường..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Hoạt động</option>
            <option value="INACTIVE">Tạm ngưng</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => handleBulkStatus("ACTIVE")}
                className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold cursor-pointer"
              >
                Mở hoạt động ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatus("INACTIVE")}
                className="px-3 py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold cursor-pointer"
              >
                Tạm ngưng ({selectedIds.length})
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => downloadAdminCsv("fields", { q, status: statusFilter }, "sporthub-fields.csv")}
            className="px-3 py-2 rounded-xl border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </button>

          <button
            type="button"
            onClick={() => setModalFieldId(null)}
            className="px-4 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0b3b2d] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm cụm sân
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fbf9] border-b border-emerald-100 text-[#4a6357] uppercase">
              <tr>
                <th className="px-4 py-3 w-10"></th>
                <th className="px-4 py-3 font-bold">Cụm sân</th>
                <th className="px-4 py-3 font-bold">Khu vực</th>
                <th className="px-4 py-3 font-bold">Chủ sân</th>
                <th className="px-4 py-3 font-bold">Sân con / Giá</th>
                <th className="px-4 py-3 font-bold">Trạng thái</th>
                <th className="px-4 py-3 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#4a6357]">
                    Đang tải danh sách cụm sân...
                  </td>
                </tr>
              ) : fields.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#4a6357]">
                    Chưa có cụm sân nào phù hợp.
                  </td>
                </tr>
              ) : (
                fields.map((f) => (
                  <tr key={f.id} className="hover:bg-emerald-50/30">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(f.id)}
                        onChange={() => toggleSelect(f.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={f.coverImage || FALLBACK_FIELD_IMAGE}
                          alt={f.name}
                          onError={handleFieldImageError}
                          className="w-12 h-9 rounded-lg object-cover bg-emerald-50 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-[#0f291e]">{f.name}</p>
                          <p className="text-[#4a6357] truncate max-w-[220px]">{f.fullAddress || f.streetAddress}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#1b3a2d]">{f.ward}</td>
                    <td className="px-4 py-3 text-[#4a6357]">{f.ownerName || "Hệ thống"}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-[#0f4c3a]">{f.subFieldsCount ?? 0} sân con</span>
                      <span className="text-[#4a6357]"> • {f.pricingRulesCount ?? 0} khung giá</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-semibold text-[11px]">
                        {f.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setModalFieldId(f.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Cấu hình
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteField(f)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 inline-flex items-center cursor-pointer"
                        aria-label={`Xóa ${f.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalFieldId !== undefined && (
        <FieldWorkbenchModal
          fieldId={modalFieldId}
          mode="admin"
          onClose={() => setModalFieldId(undefined)}
          onSaved={loadFields}
        />
      )}
    </div>
  );
}
