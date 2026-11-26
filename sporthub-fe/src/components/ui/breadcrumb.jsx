import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

// ===== COMPONENT BREADCRUMB DÙNG CHUNG =====
export default function Breadcrumb({ items = [], variant = "dark" }) {
  if (!items.length) return null;

  const isLight = variant === "light";
  const baseTextClass = isLight ? "text-ink-muted" : "text-light-green/80";
  const hoverClass = isLight ? "hover:text-emerald" : "hover:text-champagne";
  const chevronClass = isLight ? "text-ink-muted/50" : "text-light-green/50";
  const currentClass = isLight ? "text-forest" : "text-champagne";

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 font-body text-xs whitespace-nowrap overflow-hidden ${baseTextClass}`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 && (
              <ChevronRight size={13} className={`shrink-0 ${chevronClass}`} />
            )}

            {isLast || !item.to ? (
              <span
                aria-current={isLast ? "page" : undefined}
                title={item.label}
                className={`min-w-0 truncate font-semibold ${currentClass}`}
              >
                {item.label}
              </span>
            ) : (
              <Link
                to={item.to}
                className={`shrink-0 transition-colors ${hoverClass}`}
              >
                {item.label}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}