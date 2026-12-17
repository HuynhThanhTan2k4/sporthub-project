import { ChevronDown, Check } from "lucide-react";

function normalizeOption(option) {
  return typeof option === "string" ? { value: option, label: option } : option;
}

// ===== COMPONENT CHỌN TÙY CHỌN (KHUNG GIỜ BẮT ĐẦU) =====
export default function SelectOption({
  label,
  icon: Icon,
  options,
  value,
  onChange,
  isOpen,
  onToggle,
  isTwoColumns = false,
}) {
  const normalizedOptions = options.map(normalizeOption);
  const selectedOption =
    normalizedOptions.find((option) => option.value === value) || normalizedOptions[0];

  return (
    <div className="relative">
      <span className="mb-1.5 flex items-center gap-1.5 font-heading text-sm font-semibold uppercase tracking-wider text-heading">
        <Icon size={14} className="text-accent shrink-0" />
        <span>{label}</span>
      </span>

      <button
        type="button"
        onClick={onToggle}
        className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 font-body text-sm font-medium transition-all cursor-pointer ${
          value ? "text-ink" : "text-ink-muted"
        } ${
          isOpen
            ? "border-accent bg-surface ring-2 ring-accent/20"
            : "border-white dark:border-border-subtle bg-surface hover:border-accent/60"
        }`}
      >
        <span className="truncate">{selectedOption.label}</span>
        <ChevronDown
          size={15}
          className={`ml-1 shrink-0 text-ink-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-accent" : ""
          }`}
        />
      </button>

      {/* Bảng xổ xuống canh sát mép phải */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 w-full min-w-[160px] rounded-xl border border-border-subtle bg-surface-elevated p-1.5 shadow-2xl font-body">
          <div
            className={`max-h-60 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
              isTwoColumns ? "grid grid-cols-2 gap-1" : "flex flex-col gap-0.5"
            }`}
          >
            {normalizedOptions.map((option) => {
              const isSelected = option.value === value;
              const isTimeOption = isTwoColumns && option.value !== "";

              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => onChange(option.value)}
                  className={`flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isTwoColumns && option.value === ""
                      ? "col-span-2 justify-between gap-3"
                      : isTimeOption
                        ? "justify-center gap-1"
                        : "justify-between gap-4"
                  } ${
                    isSelected
                      ? "bg-emerald text-white font-semibold"
                      : "text-ink hover:bg-surface-muted hover:text-heading"
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && !isTimeOption && (
                    <Check size={14} className="shrink-0 text-white stroke-[2.5]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
