'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Dashboard',
  submissions: 'Submissions',
  payments: 'Payments',
  conference: 'Conference & News',
  users: 'Users',
};

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  const crumbs = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const label = /^\d+$/.test(segment)
      ? `Review #${segment}`
      : (SEGMENT_LABELS[segment] ?? segment.replace(/-/g, ' '));
    return { href, label, isLast: index === segments.length - 1 };
  });

  if (crumbs.length === 1) {
    crumbs.push({ href: '/admin', label: 'Overview', isLast: true });
    crumbs[0].isLast = false;
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-base text-muted">
      {crumbs.map((crumb, index) => (
        <span key={`${crumb.href}-${crumb.label}`} className="flex items-center gap-1.5">
          {index > 0 && <ChevronRight className="size-4 text-muted" aria-hidden />}
          {crumb.isLast ? (
            <span className="font-medium capitalize text-ink">{crumb.label}</span>
          ) : (
            <Link href={crumb.href} className="capitalize transition-colors hover:text-brand">
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
