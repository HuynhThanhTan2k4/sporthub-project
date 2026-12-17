import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notification-api";

const ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  STAFF: "Nhân viên vận hành",
  FIELD_OWNER: "Chủ sân đối tác",
  PLAYER: "Người chơi",
};

export default function UserMenu({ user, onLogout, variant = "navbar" }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const res = await getNotifications({ limit: 15 });
        if (!active) return;
        const items = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
        setNotifications(items);
        setUnreadCount(
          typeof res?.unreadCount === "number"
            ? res.unreadCount
            : items.filter((item) => !item.isRead).length
        );
      } catch {
        // Ignore transient notification fetch errors
      }
    };

    if (user?.id) {
      loadNotifications();
    }
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuOpen(false);
        setBellOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      try {
        await markNotificationRead(item.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // Ignore mark read failure
      }
    }
    setBellOpen(false);
    if (item.targetUrl) {
      navigate(item.targetUrl);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore failure
    }
  };

  const displayName = user?.fullName || user?.username || "Tài khoản";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const isAdminOrStaff = user?.role === "ADMIN" || user?.role === "STAFF";
  const isOwner = user?.role === "FIELD_OWNER";
  const isNavbar = variant === "navbar";

  return (
    <div ref={containerRef} className="relative flex items-center gap-2">
      {/* Notification Bell */}
      <div className="relative">
        <button
          type="button"
          aria-label="Thông báo"
          onClick={() => {
            setBellOpen((prev) => !prev);
            setMenuOpen(false);
          }}
          className={`relative flex items-center justify-center transition-colors cursor-pointer ${
            isNavbar
              ? "size-9 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-champagne"
              : "size-9 sm:size-10 rounded-xl bg-surface-muted hover:border-accent border border-border-subtle text-heading"
          }`}
        >
          <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {bellOpen && (
          <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-surface-elevated rounded-2xl shadow-2xl border border-border-subtle overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between bg-surface-muted/70">
              <span className="font-heading text-base font-bold uppercase tracking-wide text-heading">
                Thông báo
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle/60">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-ink-muted">
                  Chưa có thông báo nào.
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={`w-full text-left px-4 py-3 hover:bg-surface-muted transition cursor-pointer flex items-start gap-3 ${
                      item.isRead ? "bg-surface-elevated" : "bg-surface-muted/60"
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        item.isRead ? "bg-border-subtle" : "bg-accent"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-heading truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">
                        {item.message}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* User Account Menu */}
      <div className="relative">
        <button
          type="button"
          aria-label="Menu tài khoản"
          onClick={() => {
            setMenuOpen((prev) => !prev);
            setBellOpen(false);
          }}
          className={`flex items-center gap-2 transition-colors cursor-pointer ${
            isNavbar
              ? "h-9 pl-1.5 pr-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-white"
              : "h-9 sm:h-10 pl-1.5 pr-3 rounded-xl bg-surface border border-border-subtle hover:border-accent text-heading shadow-xs"
          }`}
        >
          <span
            className={`w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 ${
              isNavbar
                ? "bg-champagne text-forest"
                : "bg-emerald text-white"
            }`}
          >
            {initials || "SH"}
          </span>
          <span className="hidden sm:block text-left">
            <span
              className={`block text-xs font-bold leading-tight max-w-[110px] truncate ${
                isNavbar ? "text-white" : "text-heading"
              }`}
            >
              {displayName}
            </span>
            <span
              className={`block text-[10px] font-medium leading-tight ${
                isNavbar ? "text-champagne" : "text-accent"
              }`}
            >
              {ROLE_LABELS[user?.role] || user?.role || "Thành viên"}
            </span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 ${isNavbar ? "text-light-green/80" : "text-ink-muted"}`}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2.5 w-64 bg-surface-elevated rounded-2xl shadow-2xl border border-border-subtle py-2 z-50">
            <div className="px-4 py-2.5 border-b border-border-subtle">
              <p className="text-xs font-bold text-heading truncate">{displayName}</p>
              <p className="text-[11px] text-ink-muted truncate">
                {user?.phone || user?.email || user?.username}
              </p>
            </div>

            <div className="py-1.5">
              {isAdminOrStaff && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-heading hover:bg-surface-muted transition"
                >
                  <ShieldCheck className="w-4 h-4 text-accent" />
                  Trang quản trị
                </Link>
              )}

              {(isOwner || isAdminOrStaff) && (
                <Link
                  to="/owner"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-heading hover:bg-surface-muted transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-accent" />
                  Kênh chủ sân
                </Link>
              )}

              <Link
                to="/account/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted transition"
              >
                <UserIcon className="w-4 h-4 text-accent" />
                Thông tin tài khoản
              </Link>

              <Link
                to="/account/bookings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink hover:bg-surface-muted transition"
              >
                <CalendarDays className="w-4 h-4 text-accent" />
                Lịch đặt của tôi
              </Link>
            </div>

            <div className="border-t border-border-subtle pt-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Đăng xuất
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
