import { useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useClickOutside } from "../../hooks/use-click-outside";

function normalizeOption(option) {
  return typeof option === "string" ? { value: option, label: option } : option;
}

export default function CustomSelect({
  value,
  onChange,
  options = [],
  ariaLabel,
  placeholder = "Chọn...",
  size = "md",
  align = "left",
  className = "",
  minWidthClass = "min-w-[175px]",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const normalizedOptions = options.map(normalizeOption);
  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  const sizeClass =
    size === "sm" ? "h-8.5 px-2.5 rounded-lg text-xs" : "h-10 px-3.5 rounded-xl text-xs sm:text-sm";

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={`relative inline-block ${minWidthClass} ${className}`}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex w-full items-center justify-between gap-2.5 border bg-surface font-body font-semibold text-ink transition-all cursor-pointer ${sizeClass} ${
          isOpen
            ? "border-accent ring-2 ring-accent/20 text-heading"
            : "border-border-subtle hover:border-accent/70"
        }`}
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          {selectedOption?.dotClass && (
            <span className={`size-2 rounded-full shrink-0 ${selectedOption.dotClass}`} />
          )}
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-accent" : "text-ink-muted"
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } top-[calc(100%+6px)] z-50 w-max min-w-full max-w-[280px] rounded-xl border border-border-subtle bg-surface-elevated p-1.5 shadow-2xl`}
        >
          <div className="max-h-60 overflow-y-auto flex flex-col gap-0.5">
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange?.(opt.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left font-body text-xs sm:text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-emerald text-white font-semibold shadow-2xs"
                      : "text-ink font-medium hover:bg-surface-muted hover:text-heading"
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    {opt.dotClass && (
                      <span
                        className={`size-2 rounded-full shrink-0 ${
                          isSelected ? "bg-champagne" : opt.dotClass
                        }`}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && <Check size={14} strokeWidth={2.5} className="shrink-0 text-champagne" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
