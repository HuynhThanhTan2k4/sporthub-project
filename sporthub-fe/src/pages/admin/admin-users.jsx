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
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm tên, SĐT, username..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white"
          >
            <option value="">Tất cả vai trò</option>
            <option value="ADMIN">ADMIN</option>
            <option value="STAFF">STAFF</option>
            <option value="FIELD_OWNER">FIELD_OWNER</option>
            <option value="PLAYER">PLAYER</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
            <option value="LOCKED">LOCKED</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => downloadAdminCsv("users", { q, role: roleFilter, status: statusFilter }, "sporthub-users.csv")}
            className="px-3 py-2 rounded-xl border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0b3b2d] cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Tạo tài khoản
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fbf9] border-b border-emerald-100 text-[#4a6357] uppercase">
              <tr>
                <th className="px-4 py-3 font-bold">Thành viên</th>
                <th className="px-4 py-3 font-bold">Liên hệ</th>
                <th className="px-4 py-3 font-bold">Vai trò</th>
                <th className="px-4 py-3 font-bold">Trạng thái</th>
                <th className="px-4 py-3 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#4a6357]">
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#4a6357]">
                    Không tìm thấy tài khoản nào.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-emerald-50/30">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0f291e]">{u.fullName}</p>
                      <p className="text-[#4a6357]">@{u.username}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{u.phone}</p>
                      <p className="text-[#4a6357]">{u.email || "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-emerald-200 bg-white text-xs font-semibold"
                      >
                        <option value="PLAYER">PLAYER</option>
                        <option value="FIELD_OWNER">FIELD_OWNER</option>
                        <option value="STAFF">STAFF</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          u.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : u.status === "PENDING_APPROVAL"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {u.status === "PENDING_APPROVAL" && (
                        <button
                          type="button"
                          onClick={() => handleApprove(u)}
                          className="px-3 py-1.5 rounded-lg bg-[#0f4c3a] text-white font-semibold hover:bg-[#0b3b2d] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Phê duyệt
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleLock(u)}
                        className="px-2.5 py-1.5 rounded-lg border border-emerald-200 text-[#1b3a2d] font-semibold hover:bg-emerald-50 inline-flex items-center gap-1 cursor-pointer"
                      >
                        {u.status === "LOCKED" ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            Mở khóa
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="text-base font-bold text-[#0f291e]">Tạo tài khoản mới</h3>
            <input
              type="text"
              required
              placeholder="Tên đăng nhập"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Họ và tên"
              value={newUser.fullName}
              onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
            <input
              type="tel"
              required
              placeholder="Số điện thoại"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
            <input
              type="password"
              required
              placeholder="Mật khẩu"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white"
            >
              <option value="FIELD_OWNER">Chủ sân (FIELD_OWNER)</option>
              <option value="STAFF">Nhân viên (STAFF)</option>
              <option value="PLAYER">Người chơi (PLAYER)</option>
              <option value="ADMIN">Quản trị viên (ADMIN)</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0f4c3a] text-white text-xs font-semibold cursor-pointer"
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
