import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FormInput({
  id,
  name,
  label,
  type = "text",
  required = true,
  autoComplete,
  error = "",
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={inputType}
          placeholder=" "
          required={required}
          autoComplete={autoComplete}
          className={`peer h-13 w-full rounded-xl border bg-pale-green font-body font-semibold text-sm text-ink transition-all focus:outline-none ${
            error
              ? "border-red-500 focus:border-2 focus:border-red-600"
              : "border-emerald/45 focus:border-2 focus:border-forest"
          } ${isPassword ? "pl-4 pr-11" : "px-4"}`}
          {...props}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 bg-pale-green px-1.5 font-body font-semibold text-sm transition-all duration-200 peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold ${
            error
              ? "text-red-600 peer-focus:text-red-600 peer-[:not(:placeholder-shown)]:text-red-600"
              : "text-ink-muted peer-focus:text-forest peer-[:not(:placeholder-shown)]:text-forest"
          }`}
        >
          {label}
        </label>

        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1 pl-1 font-body text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
