import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/use-theme";

export default function ThemeToggle({ variant = "surface", className = "" }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";

  const variantClass =
    variant === "navbar"
      ? "size-9 rounded-xl border border-white/15 bg-white/8 text-champagne hover:bg-white/15 hover:text-gold"
      : "size-9 sm:size-10 rounded-xl border border-border-subtle bg-surface-muted text-heading hover:border-accent hover:text-accent";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center transition-colors duration-200 cursor-pointer ${variantClass} ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
