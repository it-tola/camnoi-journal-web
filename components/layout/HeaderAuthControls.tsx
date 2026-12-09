'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, CreditCard, FileText, LayoutDashboard, LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';

function getInitials(fullName: string): string {
  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);
  if (nameParts.length === 0) return '?';
  const first = nameParts[0][0];
  const last = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

function AuthControlsSkeleton() {
  return <div className="h-9 w-28 animate-pulse rounded-full bg-surface" aria-hidden />;
}

function GuestControls() {
  return (
    <Link href="/register" className="text-sm font-medium text-brand transition-colors hover:text-brand-dark">
      Register
    </Link>
  );
}

interface UserAvatarProps {
  userName: string;
  hasActiveSubscription: boolean;
}

function UserAvatar({ userName, hasActiveSubscription }: UserAvatarProps) {
  const subscriptionRingClassName = hasActiveSubscription
    ? 'ring-2 ring-brand ring-offset-2 ring-offset-white'
    : 'ring-1 ring-line';

  return (
    <span
      aria-hidden
      className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-ink ${subscriptionRingClassName}`}
    >
      {getInitials(userName)}
    </span>
  );
}

interface MemberMenuProps {
  userName: string;
  hasActiveSubscription: boolean;
  subscriptionPlan?: string | null;
  isStaff: boolean;
  onSignOut: () => Promise<void>;
}

function MemberMenu({ userName, hasActiveSubscription, subscriptionPlan, isStaff, onSignOut }: MemberMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await onSignOut();
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to sign out:', error);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Account menu for ${userName}`}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-surface"
      >
        <UserAvatar userName={userName} hasActiveSubscription={hasActiveSubscription} />
        <span className="hidden max-w-40 truncate text-sm font-medium text-ink sm:inline">{userName}</span>
        <ChevronDown className={`size-4 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute right-0 mt-2 w-64 rounded-md border border-line bg-white p-1 shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <span className="truncate text-sm font-medium text-ink">{userName}</span>
            {hasActiveSubscription ? (
              <Badge tone="brand">{subscriptionPlan ? `${subscriptionPlan} Plan` : 'Researcher Plan'}</Badge>
            ) : (
              <span className="text-xs text-muted">No subscription</span>
            )}
          </div>

          <div role="separator" className="my-1 h-px bg-line" />

          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface"
          >
            <UserCircle className="size-4 text-muted" aria-hidden />
            Profile
          </Link>

          <Link
            href="/my-submissions"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface"
          >
            <FileText className="size-4 text-muted" aria-hidden />
            My submissions
          </Link>

          {isStaff && (
            <Link
              href="/admin"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-surface"
            >
              <LayoutDashboard className="size-4 text-brand" aria-hidden />
              Admin console
            </Link>
          )}

          <Link
            href="/subscriptions"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface"
          >
            <CreditCard className="size-4 text-muted" aria-hidden />
            Manage subscription
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="size-4 text-muted" aria-hidden />
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  );
}

export function HeaderAuthControls() {
  const { user, isLoading, isAuthenticated, hasActiveSubscription, logout } = useAuth();

  if (isLoading) return <AuthControlsSkeleton />;

  if (!isAuthenticated || !user) return <GuestControls />;

  return (
    <MemberMenu
      userName={user.name}
      hasActiveSubscription={hasActiveSubscription}
      subscriptionPlan={user.subscription_plan}
      isStaff={user.role === 'editor' || user.role === 'admin'}
      onSignOut={logout}
    />
  );
}
