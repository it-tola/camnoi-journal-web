"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

interface IconInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  hint?: string;
}

export function IconInput({ label, icon: Icon, hint, type = "text", id, className = "", ...props }: IconInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {props.required && <span className="ml-0.5 text-brand">*</span>}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
          <Icon className="size-5" aria-hidden />
        </span>

        <input
          id={inputId}
          type={resolvedType}
          className={`w-full rounded-lg border border-line bg-white py-2.5 pl-11 ${isPassword ? "pr-11" : "pr-4"} text-base text-ink placeholder:text-slate-400 transition-colors focus:border-brand focus:outline-none ${className}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted transition-colors hover:text-ink"
          >
            {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        )}
      </div>

      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
