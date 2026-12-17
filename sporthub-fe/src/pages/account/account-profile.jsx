import { useState } from "react";
import { KeyRound, Save, UserCheck } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import { changeMyPassword, updateMyProfile } from "../../services/auth-api";

export default function AccountProfilePage() {
  const { user, setUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileStatus, setProfileStatus] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileStatus(null);
    try {
      const updated = await updateMyProfile({ fullName, phone, email });
      setUser?.(updated);
      setProfileStatus({ type: "success", text: "Cập nhật thông tin cá nhân thành công." });
    } catch (err) {
      setProfileStatus({ type: "error", text: err?.message || "Không thể cập nhật thông tin." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (newPassword.length < 6) {
      setPasswordStatus({ type: "error", text: "Mật khẩu mới phải có ít nhất 6 ký tự." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: "error", text: "Xác nhận mật khẩu mới không khớp." });
      return;
    }
    setSavingPassword(true);
    try {
      await changeMyPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus({ type: "success", text: "Đổi mật khẩu thành công." });
    } catch (err) {
      setPasswordStatus({ type: "error", text: err?.message || "Không thể đổi mật khẩu." });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#f4f7f5] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0f4c3a] text-white flex items-center justify-center font-bold text-lg">
            {(user?.fullName || user?.username || "SH").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0f291e]">Thông tin tài khoản</h1>
            <p className="text-sm text-[#4a6357]">
              Quản lý hồ sơ cá nhân và bảo mật cho tài khoản <span className="font-semibold">{user?.username}</span> ({user?.role})
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#0f291e] font-bold">
              <UserCheck className="w-5 h-5 text-emerald-700" />
              <h2>Hồ sơ cá nhân</h2>
            </div>

            {profileStatus && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  profileStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {profileStatus.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Họ và tên</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-2.5 rounded-xl bg-[#0f4c3a] hover:bg-[#0b3b2d] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#0f291e] font-bold">
              <KeyRound className="w-5 h-5 text-emerald-700" />
              <h2>Đổi mật khẩu</h2>
            </div>

            {passwordStatus && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  passwordStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {passwordStatus.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Mật khẩu hiện tại</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Mật khẩu mới</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b3a2d] mb-1">Nhập lại mật khẩu mới</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              {savingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
