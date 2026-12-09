'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  CreditCard,
  FileText,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  PowerIcon,
  Settings,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Submissions', href: '/admin/submissions', icon: FileText },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Conference', href: '/admin/conference', icon: CalendarDays },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

interface AppSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const AppSidebar = ({ isCollapsed, onToggleCollapse }: AppSidebarProps) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white transition-all duration-200 md:flex ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div
        className={`flex h-16 items-center border-b border-line ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden" title="CAMNOI Admin">
          <Image
            src="/images/camnoi.png"
            alt="CAMNOI"
            width={36}
            height={36}
            className="size-9 shrink-0 object-contain"
          />
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="block text-brand truncate text-base font-semibold leading-tight!">CAMNOI</span>
              <span className="block truncate text-base capitalize text-muted leading-tight!">{user?.role}</span>
            </div>
          )}
        </Link>

        {!isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <PanelLeftClose className="size-5" aria-hidden />
          </button>
        )}
      </div>

      {isCollapsed && (
        <div className="flex justify-center border-b border-line py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="rounded-md p-2 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <PanelLeftOpen className="size-5" aria-hidden />
          </button>
        </div>
      )}

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={`flex items-center rounded-md py-2.5 text-base font-medium transition-colors ${
                isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
              } ${isActive ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-surface hover:text-ink'}`}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => void logout()}
        title={isCollapsed ? 'Sign out' : undefined}
        className={`cursor-pointer w-full flex justify-center items-center py-4 text-left text-base text-white bg-rose-500 transition-colors hover:bg-rose-600 hover:text-white/90 ${
          isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
        }`}
      >
        {!isCollapsed && <span className="text-base">Sign out</span>}
        <PowerIcon className="size-5 shrink-0" aria-hidden />
      </button>
    </aside>
  );
};

export default AppSidebar;
