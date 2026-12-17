import { Check } from "lucide-react";

export default function CustomCheckbox({
  checked = false,
  onChange,
  label,
  ariaLabel,
  className = "",
}) {
  return (
    <label
      className={`inline-flex items-center gap-2 font-body text-xs font-medium text-ink cursor-pointer select-none ${className}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked, e)}
        aria-label={ariaLabel || label}
        className="sr-only"
      />
      <span
        className={`flex size-4.5 shrink-0 items-center justify-center rounded-md border transition-colors ${
          checked
            ? "border-emerald bg-emerald text-white"
            : "border-border-subtle bg-surface hover:border-accent"
        }`}
      >
        {checked && <Check size={12} strokeWidth={3} />}
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}
