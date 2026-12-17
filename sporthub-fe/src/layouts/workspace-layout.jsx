import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowLeft, Menu, X } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import UserMenu from "../components/navigation/user-menu";

export default function WorkspaceLayout({ title, subtitle, navItems = [], children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7f5] flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0f291e] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/home" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#d4af37] text-[#0f291e] font-black text-sm flex items-center justify-center">
              SH
            </span>
            <div>
              <p className="text-sm font-bold tracking-wide">SportHub</p>
              <p className="text-[10px] text-emerald-300/80 uppercase tracking-wider">{title}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-emerald-200 hover:text-white cursor-pointer"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-[#1a4d3a] text-[#f5d76e] shadow-xs"
                      : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <Link
            to="/home"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-200 hover:bg-white/10 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Về trang người chơi
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-emerald-100 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#0f4c3a] hover:bg-emerald-50 cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#0f291e] truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#4a6357] truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <UserMenu user={user} onLogout={logout} />
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
