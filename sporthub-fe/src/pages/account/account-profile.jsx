import { useState } from "react";
import { KeyRound, Mail, Phone, Save, Shield, UserCheck } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import { changeMyPassword, updateMyProfile } from "../../services/auth-api";
import Breadcrumb from "../../components/ui/breadcrumb";
import Button from "../../components/ui/button";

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

  const initials = (user?.fullName || user?.username || "SH")
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-[80vh] bg-page pb-16">
      <section className="relative pt-28 pb-10 bg-linear-to-br from-forest to-emerald text-white shadow-[0_8px_24px_rgba(14,36,31,0.14)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Breadcrumb
            items={[
              { label: "Trang chủ", to: "/home" },
              { label: "Thông tin tài khoản" },
            ]}
          />
          <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white">
            Thông tin tài khoản
          </h1>
          <p className="mt-1 font-body text-sm text-light-green">
            Quản lý hồ sơ cá nhân, số điện thoại nhận sân và bảo mật tài khoản SportHub.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left 5 cols: Member Card + Password Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-surface rounded-2xl border border-border-subtle p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald text-white flex items-center justify-center font-heading text-2xl font-bold shrink-0">
                {initials || "SH"}
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-heading truncate">
                  {user?.fullName || user?.username}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-ink-muted">@{user?.username}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted border border-border-subtle px-2.5 py-0.5 font-semibold text-accent">
                    <Shield className="w-3 h-3" />
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4 space-y-2 text-xs text-ink-muted">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-accent" />
                <span>{user?.phone || "Chưa cập nhật số điện thoại"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-accent" />
                <span>{user?.email || "Chưa cập nhật email"}</span>
              </p>
            </div>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="bg-surface rounded-2xl border border-border-subtle p-6 sm:p-7 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2 font-heading text-xl font-bold uppercase tracking-wide text-heading">
              <KeyRound className="w-5 h-5 text-accent" />
              <h2>Đổi mật khẩu</h2>
            </div>

            {passwordStatus && (
              <div
                className={`p-3 rounded-xl text-xs font-medium border ${
                  passwordStatus.type === "success"
                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                    : "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25"
                }`}
              >
                {passwordStatus.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-heading mb-1.5">
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface-muted/40 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-heading mb-1.5">Mật khẩu mới</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface-muted/40 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-heading mb-1.5">
                Nhập lại mật khẩu mới
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface-muted/40 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>

            <Button type="submit" size="lg" disabled={savingPassword} className="w-full">
              <KeyRound className="w-4 h-4" />
              {savingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
            </Button>
          </form>
        </div>

        {/* Right 7 cols: Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bg-surface rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-2 font-heading text-2xl font-bold uppercase tracking-wide text-heading">
            <UserCheck className="w-5 h-5 text-accent" />
            <h2>Hồ sơ cá nhân</h2>
          </div>

          {profileStatus && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium border ${
                profileStatus.type === "success"
                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                  : "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25"
              }`}
            >
              {profileStatus.text}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-heading mb-1.5">Họ và tên</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface-muted/40 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-heading mb-1.5">Số điện thoại</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface-muted/40 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-heading mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface-muted/40 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" size="lg" disabled={savingProfile} className="w-full sm:w-auto">
              <Save className="w-4 h-4" />
              {savingProfile ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
