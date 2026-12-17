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

export default function UserMenu({ user, onLogout }) {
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
          className="relative w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#0f4c3a] flex items-center justify-center transition cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {bellOpen && (
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-emerald-50 flex items-center justify-between bg-[#f8fbf9]">
              <span className="text-sm font-bold text-[#0f291e]">Thông báo</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-emerald-50">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-gray-500">
                  Chưa có thông báo nào.
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={`w-full text-left px-4 py-3 hover:bg-emerald-50/60 transition cursor-pointer flex items-start gap-3 ${
                      item.isRead ? "bg-white" : "bg-emerald-50/40"
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        item.isRead ? "bg-gray-200" : "bg-emerald-600"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#0f291e] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#4a6357] mt-0.5 line-clamp-2">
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
          className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white border border-emerald-100 hover:border-emerald-300 shadow-xs transition cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[#0f4c3a] text-white text-xs font-bold flex items-center justify-center">
            {initials || "SH"}
          </span>
          <span className="hidden sm:block text-left">
            <span className="block text-xs font-bold text-[#0f291e] leading-tight max-w-[120px] truncate">
              {displayName}
            </span>
            <span className="block text-[10px] text-emerald-700 font-medium leading-tight">
              {ROLE_LABELS[user?.role] || user?.role || "Thành viên"}
            </span>
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50">
            <div className="px-4 py-2 border-b border-emerald-50">
              <p className="text-xs font-bold text-[#0f291e] truncate">{displayName}</p>
              <p className="text-[11px] text-[#4a6357] truncate">
                {user?.phone || user?.email || user?.username}
              </p>
            </div>

            <div className="py-1">
              {isAdminOrStaff && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Trang quản trị
                </Link>
              )}

              {(isOwner || isAdminOrStaff) && (
                <Link
                  to="/owner"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-emerald-700" />
                  Kênh chủ sân
                </Link>
              )}

              <Link
                to="/account/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1b3a2d] hover:bg-emerald-50 transition"
              >
                <UserIcon className="w-4 h-4 text-emerald-700" />
                Thông tin tài khoản
              </Link>

              <Link
                to="/account/bookings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1b3a2d] hover:bg-emerald-50 transition"
              >
                <CalendarDays className="w-4 h-4 text-emerald-700" />
                Lịch đặt của tôi
              </Link>
            </div>

            <div className="border-t border-emerald-50 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
