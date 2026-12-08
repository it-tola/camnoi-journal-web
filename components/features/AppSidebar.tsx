'use client';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, CalendarDays, CreditCard, FileText, LayoutDashboard, LogOut, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Submissions', href: '/admin/submissions', icon: FileText },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Conference', href: '/admin/conference', icon: CalendarDays },
  { label: 'Users', href: '/admin/users', icon: Users },
];

const AppSidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
      <div className="flex h-16 items-center gap-2 border-b border-line px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Image src="/images/camnoi.png" alt="CAMNOI" width={36} height={36} className="size-9 object-contain" />
          <div>
            <span className="block text-base font-semibold text-primary">CAMNOI</span>
            <span className="block text-base text-muted capitalize">{user?.role}</span>
          </div>
        </Link>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-base font-medium transition-colors ${
                isActive ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-surface hover:text-ink'
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-line p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-base text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Public site
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-base text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;
