import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "outline" | "outlineLight";

const variantClassNames: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  outline: "border border-line bg-white text-ink hover:bg-surface",
  outlineLight: "border border-white/40 text-white hover:bg-white/10",
};

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  href?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function Button({ children, variant = "primary", href, type = "button", onClick, disabled = false, className = "" }: ButtonProps) {
  const classNames = `inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variantClassNames[variant]} ${className}`;
  if (href) {
    return <Link href={href} className={classNames}>{children}</Link>;
  }
  return <button type={type} onClick={onClick} disabled={disabled} className={classNames}>{children}</button>;
}
