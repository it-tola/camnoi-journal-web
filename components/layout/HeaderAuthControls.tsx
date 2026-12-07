'use client';

import Link from 'next/link';
import { LogOut, UserCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';

export function HeaderAuthControls() {
  const { user, isLoading, isAuthenticated, hasActiveSubscription, logout } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/login" className="text-sm font-medium text-muted transition-colors hover:text-ink">
          Sign in
        </Link>
        <Link href="/register" className="hidden text-sm font-medium text-brand transition-colors hover:text-brand-dark sm:inline">
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/subscriptions" className="hidden items-center gap-2 text-sm text-ink sm:flex">
        <UserCheck className="size-4 text-brand" aria-hidden />
        <span>{user.name}</span>
        {hasActiveSubscription && <Badge tone="brand">1-Yr Active</Badge>}
      </Link>
      <button
        type="button"
        onClick={() => void logout()}
        title="Sign out"
        className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-ink"
      >
        <LogOut className="size-4" aria-hidden />
        <span className="hidden sm:inline">Sign out</span>
      </button>
    </div>
  );
}
