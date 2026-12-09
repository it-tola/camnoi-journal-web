import type { ReactNode } from 'react';
import { BookOpen, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

/**
 * Reusable empty-record placeholder card.
 */
export function EmptyState({
  title,
  description,
  icon: Icon = BookOpen,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <Card className={`p-10 text-center ${className}`}>
      <Icon className="mx-auto size-10 text-muted" aria-hidden />
      <h2 className="mt-4 text-xl font-semibold text-ink">{title}</h2>
      {description && <p className="mt-2 text-base text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
