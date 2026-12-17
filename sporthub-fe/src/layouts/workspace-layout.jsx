import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowLeft, Menu, X } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import UserMenu from "../components/navigation/user-menu";
import ThemeToggle from "../components/ui/theme-toggle";

export default function WorkspaceLayout({ title, subtitle, navItems = [], children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-dvh overflow-hidden bg-page text-ink flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Viewport-locked Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-68 h-dvh shrink-0 bg-dark-emerald text-white border-r border-white/10 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-6 shrink-0 flex items-center justify-between border-b border-white/10">
          <Link to="/home" className="flex items-center gap-3 min-w-0">
            <span className="font-logo text-2xl bg-linear-to-r from-gold to-champagne bg-clip-text text-transparent">
              SPORTHUB
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-light-green/80 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-2 shrink-0">
          <span className="inline-flex items-center rounded-full border border-champagne/30 bg-white/5 px-2.5 py-0.5 font-body text-[10px] font-bold uppercase tracking-widest text-champagne">
            {title}
          </span>
        </div>

        <nav className="flex-1 px-3.5 py-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-body text-sm transition-all ${
                    isActive
                      ? "bg-forest text-champagne border-l-3 border-champagne font-semibold shadow-xs"
                      : "text-light-green/80 hover:bg-white/8 hover:text-white font-medium"
                  }`
                }
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 shrink-0 border-t border-white/10">
          <Link
            to="/home"
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl font-body text-xs font-semibold text-light-green hover:bg-white/10 hover:text-champagne transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Về trang người chơi
          </Link>
        </div>
      </aside>

      {/* Independent Scroll Workspace Pane */}
      <div className="flex-1 min-w-0 h-dvh flex flex-col overflow-hidden">
        <header className="h-16 shrink-0 bg-surface/95 backdrop-blur-md border-b border-border-subtle px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-border-subtle bg-surface-muted text-heading hover:border-accent cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-xl sm:text-2xl font-bold uppercase tracking-wide text-heading truncate leading-none">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 font-body text-xs text-ink-muted truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant="surface" />
            <UserMenu user={user} onLogout={logout} variant="workspace" />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
