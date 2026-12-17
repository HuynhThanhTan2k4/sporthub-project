import { useEffect, useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import {
  createAdminField,
  createAdminPricingRule,
  createAdminSubField,
  createOwnerField,
  createOwnerPricingRule,
  createOwnerSubField,
  deleteAdminPricingRule,
  deleteAdminSubField,
  deleteOwnerPricingRule,
  deleteOwnerSubField,
  getAdminFieldWorkspace,
  getOwnerFieldWorkspace,
  updateAdminField,
  updateOwnerField,
  uploadFieldImage,
} from "../../../services/management-api";
import { FALLBACK_FIELD_IMAGE, handleFieldImageError } from "../../../utils/image-utils";
import CustomSelect from "../../../components/ui/custom-select";
import CustomCheckbox from "../../../components/ui/custom-checkbox";

const FIELD_STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Đang hoạt động", dotClass: "bg-emerald-500" },
  { value: "INACTIVE", label: "Tạm ngưng", dotClass: "bg-amber-500" },
];

const PITCH_TYPE_OPTIONS = [
  { value: "Sân 5", label: "Sân 5" },
  { value: "Sân 7", label: "Sân 7" },
  { value: "Sân 11", label: "Sân 11" },
];

const EMPTY_FIELD = {
  name: "",
  streetAddress: "",
  ward: "",
  legacyArea: "",
  city: "TP.HCM",
  phone: "",
  googleMapsUrl: "",
  description: "",
  coverImage: "/images/fields/pitch-1.svg",
  status: "ACTIVE",
};

export default function FieldWorkbenchModal({ fieldId, mode = "admin", onClose, onSaved }) {
  const isEdit = Boolean(fieldId);
  const [tab, setTab] = useState("info");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState(EMPTY_FIELD);
  const [subFields, setSubFields] = useState([]);
  const [pricingRules, setPricingRules] = useState([]);

  const [newSubName, setNewSubName] = useState("");
  const [newSubType, setNewSubType] = useState("Sân 5");

  const [newRule, setNewRule] = useState({
    fieldType: "Sân 5",
    startTime: "17:30",
    endTime: "19:00",
    price: 350000,
    isPeakHour: true,
    allowPayLater: false,
  });

  useEffect(() => {
    if (!fieldId) return;
    let active = true;
    const fetchFn = mode === "admin" ? getAdminFieldWorkspace : getOwnerFieldWorkspace;
    fetchFn(fieldId)
      .then((ws) => {
        if (!active) return;
        const f = ws.field || ws;
        setForm({
          name: f.name || "",
          streetAddress: f.streetAddress || f.fullAddress || "",
          ward: f.ward || "",
          legacyArea: f.legacyArea || "",
          city: f.city || "TP.HCM",
          phone: f.phone || "",
          googleMapsUrl: f.googleMapsUrl || "",
          description: f.description || "",
          coverImage: f.coverImage || "/images/fields/pitch-1.svg",
          status: f.status || "ACTIVE",
        });
        setSubFields(ws.subFields || []);
        setPricingRules(ws.pricingRules || []);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", text: err?.message || "Không tải được thông tin sân." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fieldId, mode]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const res = await uploadFieldImage(file);
      setForm((prev) => ({ ...prev, coverImage: res.url }));
      setFeedback({ type: "success", text: "Tải ảnh sân lên thành công." });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Upload ảnh thất bại." });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveField = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      if (isEdit) {
        const updateFn = mode === "admin" ? updateAdminField : updateOwnerField;
        await updateFn(fieldId, form);
      } else {
        const createFn = mode === "admin" ? createAdminField : createOwnerField;
        await createFn(form);
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể lưu thông tin sân." });
    } finally {
      setSaving(false);
    }
  };

  const handleAddSubField = async (e) => {
    e.preventDefault();
    if (!fieldId || !newSubName.trim()) return;
    try {
      const fn = mode === "admin" ? createAdminSubField : createOwnerSubField;
      const created = await fn(fieldId, { name: newSubName.trim(), fieldType: newSubType, status: "ACTIVE" });
      setSubFields((prev) => [...prev, created]);
      setNewSubName("");
      onSaved?.();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể thêm sân con." });
    }
  };

  const handleDeleteSubField = async (subId) => {
    if (!fieldId) return;
    try {
      const fn = mode === "admin" ? deleteAdminSubField : deleteOwnerSubField;
      await fn(fieldId, subId);
      setSubFields((prev) => prev.filter((s) => s.id !== subId));
      onSaved?.();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể xóa sân con." });
    }
  };

  const handleAddPricingRule = async (e) => {
    e.preventDefault();
    if (!fieldId) return;
    try {
      const fn = mode === "admin" ? createAdminPricingRule : createOwnerPricingRule;
      const payload = {
        ...newRule,
        price: Number(newRule.price),
        allowPayLater: newRule.isPeakHour ? false : newRule.allowPayLater,
        depositPercent: 30,
        isActive: true,
      };
      const created = await fn(fieldId, payload);
      setPricingRules((prev) => [...prev, created]);
      onSaved?.();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể thêm bảng giá." });
    }
  };

  const handleDeletePricingRule = async (ruleId) => {
    if (!fieldId) return;
    try {
      const fn = mode === "admin" ? deleteAdminPricingRule : deleteOwnerPricingRule;
      await fn(fieldId, ruleId);
      setPricingRules((prev) => prev.filter((r) => r.id !== ruleId));
      onSaved?.();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể xóa bảng giá." });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between bg-surface-muted/70">
          <h2 className="font-heading text-xl font-bold uppercase tracking-wide text-heading">
            {isEdit ? `Cấu hình sân: ${form.name || `#${fieldId}`}` : "Thêm cụm sân mới"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:bg-surface-muted hover:text-heading cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEdit && (
          <div className="px-6 pt-3 border-b border-border-subtle flex gap-2 bg-surface">
            {[
              { key: "info", label: "Thông tin & Ảnh" },
              { key: "subfields", label: `Sân con (${subFields.length})` },
              { key: "pricing", label: `Bảng giá 90p (${pricingRules.length})` },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                  tab === item.key
                    ? "border-accent text-accent"
                    : "border-transparent text-ink-muted hover:text-heading"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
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

          {loading ? (
            <p className="text-sm text-ink-muted py-8 text-center">Đang tải dữ liệu sân...</p>
          ) : tab === "info" ? (
            <form onSubmit={handleSaveField} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <img
                  src={form.coverImage || FALLBACK_FIELD_IMAGE}
                  alt={form.name}
                  onError={handleFieldImageError}
                  className="w-full sm:w-44 h-28 object-cover rounded-xl border border-border-subtle bg-surface-muted"
                />
                <div className="flex-1 space-y-2 w-full">
                  <label className="block text-xs font-semibold text-heading">URL Ảnh bìa hoặc Upload</label>
                  <input
                    type="text"
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-xs text-ink"
                  />
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-muted border border-border-subtle text-heading text-xs font-semibold hover:border-accent cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-accent" />
                    {uploading ? "Đang tải lên..." : "Tải ảnh từ máy"}
                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Tên cụm sân *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Số điện thoại liên hệ *</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-heading mb-1">Địa chỉ *</label>
                  <input
                    type="text"
                    required
                    value={form.streetAddress}
                    onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Phường / Xã *</label>
                  <input
                    type="text"
                    required
                    value={form.ward}
                    onChange={(e) => setForm({ ...form, ward: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Quận / Khu vực</label>
                  <input
                    type="text"
                    value={form.legacyArea}
                    onChange={(e) => setForm({ ...form, legacyArea: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Thành phố</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Link Google Maps</label>
                  <input
                    type="text"
                    value={form.googleMapsUrl}
                    onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-heading mb-1">Trạng thái</label>
                  <CustomSelect
                    ariaLabel="Trạng thái cụm sân"
                    value={form.status}
                    onChange={(status) => setForm({ ...form, status })}
                    options={FIELD_STATUS_OPTIONS}
                    className="w-full"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-heading mb-1">Mô tả</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface text-sm text-ink"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-border-subtle text-xs font-semibold text-ink-muted cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo cụm sân"}
                </button>
              </div>
            </form>
          ) : tab === "subfields" ? (
            <div className="space-y-4">
              <form
                onSubmit={handleAddSubField}
                className="flex flex-wrap gap-2 items-end bg-surface-muted/60 p-3 rounded-xl border border-border-subtle"
              >
                <div className="flex-1 min-w-[160px]">
                  <label className="block text-[11px] font-semibold text-heading mb-1">Tên sân con</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Sân 5C"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-border-subtle bg-surface text-xs text-ink"
                  />
                </div>
                <div className="w-36">
                  <label className="block text-[11px] font-semibold text-heading mb-1">Loại sân</label>
                  <CustomSelect
                    size="sm"
                    ariaLabel="Loại sân con"
                    value={newSubType}
                    onChange={setNewSubType}
                    options={PITCH_TYPE_OPTIONS}
                    minWidthClass="w-full"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm sân con
                </button>
              </form>

              <div className="divide-y divide-border-subtle/60 border border-border-subtle rounded-xl overflow-hidden">
                {subFields.map((sub) => (
                  <div key={sub.id} className="px-4 py-3 flex items-center justify-between text-sm bg-surface">
                    <div>
                      <span className="font-semibold text-heading">{sub.name}</span>
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-surface-muted border border-border-subtle text-accent">
                        {sub.fieldType}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubField(sub.id)}
                      className="text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 p-1.5 rounded-lg cursor-pointer"
                      aria-label={`Xóa ${sub.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <form
                onSubmit={handleAddPricingRule}
                className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end bg-surface-muted/60 p-3 rounded-xl border border-border-subtle"
              >
                <div>
                  <label className="block text-[11px] font-semibold text-heading mb-1">Loại sân</label>
                  <CustomSelect
                    size="sm"
                    ariaLabel="Loại sân áp dụng giá"
                    value={newRule.fieldType}
                    onChange={(fieldType) => setNewRule({ ...newRule, fieldType })}
                    options={PITCH_TYPE_OPTIONS}
                    minWidthClass="w-full"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-heading mb-1">Bắt đầu</label>
                  <input
                    type="text"
                    value={newRule.startTime}
                    onChange={(e) => setNewRule({ ...newRule, startTime: e.target.value })}
                    className="w-full h-9 px-2 rounded-lg border border-border-subtle bg-surface text-xs text-ink font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-heading mb-1">Kết thúc</label>
                  <input
                    type="text"
                    value={newRule.endTime}
                    onChange={(e) => setNewRule({ ...newRule, endTime: e.target.value })}
                    className="w-full h-9 px-2 rounded-lg border border-border-subtle bg-surface text-xs text-ink font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-heading mb-1">Giá (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={newRule.price}
                    onChange={(e) => setNewRule({ ...newRule, price: e.target.value })}
                    className="w-full h-9 px-2 rounded-lg border border-border-subtle bg-surface text-xs text-ink tabular-nums"
                  />
                </div>
                <div className="py-2">
                  <CustomCheckbox
                    label="Giờ vàng"
                    checked={newRule.isPeakHour}
                    onChange={(checked) =>
                      setNewRule({
                        ...newRule,
                        isPeakHour: checked,
                        allowPayLater: checked ? false : newRule.allowPayLater,
                      })
                    }
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-3 rounded-lg bg-emerald hover:bg-forest text-white text-xs font-semibold cursor-pointer"
                >
                  + Thêm giá
                </button>
              </form>

              <div className="divide-y divide-border-subtle/60 border border-border-subtle rounded-xl overflow-hidden">
                {pricingRules.map((rule) => (
                  <div key={rule.id} className="px-4 py-3 flex items-center justify-between text-xs bg-surface">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-heading">{rule.fieldType}</span>
                      <span className="font-mono text-accent bg-surface-muted border border-border-subtle px-2 py-0.5 rounded">
                        {rule.startTime} - {rule.endTime}
                      </span>
                      <span className="font-bold text-accent tabular-nums">
                        {new Intl.NumberFormat("vi-VN").format(Number(rule.price || 0))}đ
                      </span>
                      {rule.isPeakHour && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-champagne font-semibold">
                          Giờ vàng (Cọc trước)
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePricingRule(rule.id)}
                      className="text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 p-1.5 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
