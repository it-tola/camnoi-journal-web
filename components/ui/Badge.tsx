import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning';

const toneClassNames: Record<BadgeTone, string> = {
  neutral: 'bg-surface text-muted',
  brand: 'bg-brand-soft text-brand',
  success: 'bg-emerald-50 text-emerald-800',
  warning: 'bg-amber-50 text-amber-800',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-0.5 text-base font-medium ${toneClassNames[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
