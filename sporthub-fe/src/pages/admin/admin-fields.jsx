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
import CustomSelect from "../../components/ui/custom-select";
import CustomCheckbox from "../../components/ui/custom-checkbox";
import ConfirmDialog from "../../components/ui/confirm-dialog";

const FIELD_STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Hoạt động", dotClass: "bg-emerald-500" },
  { value: "INACTIVE", label: "Tạm ngưng", dotClass: "bg-amber-500" },
];

export default function AdminFieldsPage() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [modalFieldId, setModalFieldId] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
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

  const handleConfirmDeleteField = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminField(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback({ type: "success", text: `Đã ngưng hoạt động cụm sân "${deleteTarget.name}".` });
      loadFields();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể xóa sân." });
    } finally {
      setDeleting(false);
    }
  };

  const allSelected = fields.length > 0 && fields.every((f) => selectedIds.includes(f.id));
  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? fields.map((f) => f.id) : []);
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

      <div className="bg-surface rounded-2xl border border-border-subtle p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo tên sân, phường..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink placeholder:text-ink-muted/65 focus:outline-none focus:border-accent"
            />
          </div>

          <CustomSelect
            ariaLabel="Lọc trạng thái sân"
            value={statusFilter}
            onChange={setStatusFilter}
            options={FIELD_STATUS_OPTIONS}
            minWidthClass="min-w-[180px]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => handleBulkStatus("ACTIVE")}
                className="h-10 px-3 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
              >
                Mở hoạt động ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatus("INACTIVE")}
                className="h-10 px-3 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
              >
                Tạm ngưng ({selectedIds.length})
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => downloadAdminCsv("fields", { q, status: statusFilter }, "sporthub-fields.csv")}
            className="h-10 px-3.5 rounded-xl border border-border-subtle bg-surface text-heading text-xs font-semibold inline-flex items-center gap-1.5 hover:border-accent cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </button>

          <button
            type="button"
            onClick={() => setModalFieldId(null)}
            className="h-10 px-4 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            Thêm cụm sân
          </button>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-subtle overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-ink-muted uppercase text-xs">
              <tr>
                <th className="px-4 py-3.5 w-10">
                  <CustomCheckbox
                    ariaLabel="Chọn tất cả cụm sân"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="px-4 py-3.5 font-bold">Cụm sân</th>
                <th className="px-4 py-3.5 font-bold">Khu vực</th>
                <th className="px-4 py-3.5 font-bold">Chủ sân</th>
                <th className="px-4 py-3.5 font-bold">Sân con / Giá</th>
                <th className="px-4 py-3.5 font-bold">Trạng thái</th>
                <th className="px-4 py-3.5 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                    Đang tải danh sách cụm sân...
                  </td>
                </tr>
              ) : fields.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                    Chưa có cụm sân nào phù hợp.
                  </td>
                </tr>
              ) : (
                fields.map((f) => (
                  <tr key={f.id} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <CustomCheckbox
                        ariaLabel={`Chọn ${f.name}`}
                        checked={selectedIds.includes(f.id)}
                        onChange={() => toggleSelect(f.id)}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={f.coverImage || FALLBACK_FIELD_IMAGE}
                          alt={f.name}
                          onError={handleFieldImageError}
                          className="w-14 h-10 rounded-lg object-cover bg-surface-muted shrink-0"
                        />
                        <div>
                          <p className="font-bold text-heading">{f.name}</p>
                          <p className="text-xs text-ink-muted truncate max-w-[220px]">
                            {f.fullAddress || f.streetAddress}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink">{f.ward}</td>
                    <td className="px-4 py-3.5 text-ink-muted">{f.ownerName || "Hệ thống"}</td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="font-semibold text-accent">{f.subFieldsCount ?? 0} sân con</span>
                      <span className="text-ink-muted"> • {f.pricingRulesCount ?? 0} khung giá</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-1 rounded-full bg-surface-muted border border-border-subtle text-heading font-semibold text-[11px]">
                        {f.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setModalFieldId(f.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-surface-muted border border-border-subtle text-heading text-xs font-semibold hover:border-accent inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Settings2 className="w-3.5 h-3.5 text-accent" />
                        Cấu hình
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(f)}
                        className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 inline-flex items-center cursor-pointer"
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

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Ngưng hoạt động cụm sân"
        message={
          deleteTarget
            ? `Bạn chắc chắn muốn ngưng/xóa cụm sân "${deleteTarget.name}"?`
            : ""
        }
        confirmLabel="Xác nhận xóa"
        loading={deleting}
        onConfirm={handleConfirmDeleteField}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
