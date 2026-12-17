import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, Lock, Search, Unlock, UserPlus } from "lucide-react";
import {
  approveAdminUser,
  changeAdminUserRole,
  changeAdminUserStatus,
  createAdminUser,
  downloadAdminCsv,
  getAdminUsers,
} from "../../services/management-api";
import CustomSelect from "../../components/ui/custom-select";

const ROLE_FILTER_OPTIONS = [
  { value: "", label: "Tất cả vai trò" },
  { value: "ADMIN", label: "ADMIN", dotClass: "bg-rose-500" },
  { value: "STAFF", label: "STAFF", dotClass: "bg-amber-500" },
  { value: "FIELD_OWNER", label: "FIELD_OWNER", dotClass: "bg-emerald-500" },
  { value: "PLAYER", label: "PLAYER", dotClass: "bg-sky-500" },
];

const USER_STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "ACTIVE", dotClass: "bg-emerald-500" },
  { value: "PENDING_APPROVAL", label: "PENDING_APPROVAL", dotClass: "bg-amber-500" },
  { value: "LOCKED", label: "LOCKED", dotClass: "bg-rose-500" },
];

const USER_ROLE_OPTIONS = [
  { value: "PLAYER", label: "PLAYER" },
  { value: "FIELD_OWNER", label: "FIELD_OWNER" },
  { value: "STAFF", label: "STAFF" },
  { value: "ADMIN", label: "ADMIN" },
];

const CREATE_USER_ROLE_OPTIONS = [
  { value: "FIELD_OWNER", label: "Chủ sân (FIELD_OWNER)" },
  { value: "STAFF", label: "Nhân viên (STAFF)" },
  { value: "PLAYER", label: "Người chơi (PLAYER)" },
  { value: "ADMIN", label: "Quản trị viên (ADMIN)" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({
    username: "",
    fullName: "",
    phone: "",
    email: "",
    password: "",
    role: "FIELD_OWNER",
  });

  const loadUsers = useCallback(async () => {
    try {
      const res = await getAdminUsers({ q, role: roleFilter, status: statusFilter });
      setUsers(Array.isArray(res) ? res : res?.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không tải được danh sách người dùng." });
    } finally {
      setLoading(false);
    }
  }, [q, roleFilter, statusFilter]);

  useEffect(() => {
    let active = true;
    getAdminUsers({ q, role: roleFilter, status: statusFilter })
      .then((res) => {
        if (active) setUsers(Array.isArray(res) ? res : res?.items || []);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", text: err?.message || "Không tải được danh sách người dùng." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, roleFilter, statusFilter]);

  const handleApprove = async (user) => {
    try {
      const updated = await approveAdminUser(user.id);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      setFeedback({ type: "success", text: `Đã phê duyệt tài khoản ${user.fullName}.` });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Phê duyệt thất bại." });
    }
  };

  const handleToggleLock = async (user) => {
    const nextStatus = user.status === "LOCKED" ? "ACTIVE" : "LOCKED";
    try {
      const updated = await changeAdminUserStatus(user.id, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể đổi trạng thái." });
    }
  };

  const handleRoleChange = async (user, role) => {
    try {
      const updated = await changeAdminUserRole(user.id, role);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể đổi vai trò." });
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await createAdminUser(newUser);
      setShowCreate(false);
      setNewUser({ username: "", fullName: "", phone: "", email: "", password: "", role: "FIELD_OWNER" });
      setFeedback({ type: "success", text: "Tạo tài khoản mới thành công." });
      loadUsers();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Không thể tạo tài khoản." });
    }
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
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm tên, SĐT, username..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-border-subtle bg-surface-muted/40 text-xs text-ink placeholder:text-ink-muted/65 focus:outline-none focus:border-accent"
            />
          </div>

          <CustomSelect
            ariaLabel="Lọc vai trò"
            value={roleFilter}
            onChange={setRoleFilter}
            options={ROLE_FILTER_OPTIONS}
            minWidthClass="min-w-[165px]"
          />

          <CustomSelect
            ariaLabel="Lọc trạng thái tài khoản"
            value={statusFilter}
            onChange={setStatusFilter}
            options={USER_STATUS_OPTIONS}
            minWidthClass="min-w-[185px]"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => downloadAdminCsv("users", { q, role: roleFilter, status: statusFilter }, "sporthub-users.csv")}
            className="h-10 px-3.5 rounded-xl border border-border-subtle bg-surface text-heading text-xs font-semibold inline-flex items-center gap-1.5 hover:border-accent cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="h-10 px-4 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Tạo tài khoản
          </button>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-subtle shadow-xs">
        <div className="overflow-x-auto pb-2">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-ink-muted uppercase text-xs">
              <tr>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Thành viên</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Liên hệ</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Vai trò</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold">Trạng thái</th>
                <th className="px-4 sm:px-5 py-3.5 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                    Không tìm thấy tài khoản nào.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="px-4 sm:px-5 py-3.5">
                      <p className="font-bold text-heading">{u.fullName}</p>
                      <p className="text-xs font-mono text-ink-muted">@{u.username}</p>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-xs">
                      <p className="text-ink font-medium">{u.phone}</p>
                      <p className="text-ink-muted">{u.email || "—"}</p>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <CustomSelect
                        size="sm"
                        ariaLabel={`Vai trò của ${u.fullName}`}
                        value={u.role}
                        onChange={(role) => handleRoleChange(u, role)}
                        options={USER_ROLE_OPTIONS}
                        minWidthClass="min-w-[140px]"
                      />
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          u.status === "ACTIVE"
                            ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                            : u.status === "PENDING_APPROVAL"
                              ? "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25"
                              : "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      {u.status === "PENDING_APPROVAL" && (
                        <button
                          type="button"
                          onClick={() => handleApprove(u)}
                          className="px-3 py-1.5 rounded-lg bg-emerald hover:bg-forest text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Phê duyệt
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleLock(u)}
                        className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface text-heading text-xs font-semibold hover:border-accent inline-flex items-center gap-1 cursor-pointer"
                      >
                        {u.status === "LOCKED" ? (
                          <>
                            <Unlock className="w-3.5 h-3.5 text-accent" />
                            Mở khóa
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5 text-ink-muted" />
                            Khóa
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-surface-elevated border border-border-subtle rounded-2xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading">
              Tạo tài khoản mới
            </h3>
            <input
              type="text"
              required
              placeholder="Tên đăng nhập"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-xs text-ink"
            />
            <input
              type="text"
              required
              placeholder="Họ và tên"
              value={newUser.fullName}
              onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-xs text-ink"
            />
            <input
              type="tel"
              required
              placeholder="Số điện thoại"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-xs text-ink"
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-xs text-ink"
            />
            <input
              type="password"
              required
              placeholder="Mật khẩu"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-surface text-xs text-ink"
            />
            <CustomSelect
              ariaLabel="Chọn vai trò tài khoản mới"
              value={newUser.role}
              onChange={(role) => setNewUser({ ...newUser, role })}
              options={CREATE_USER_ROLE_OPTIONS}
              className="w-full"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl border border-border-subtle text-xs font-semibold text-ink-muted cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald hover:bg-forest text-white text-xs font-semibold cursor-pointer"
              >
                Tạo tài khoản
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
