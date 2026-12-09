'use client';

import { useState, type ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Breadcrumb } from '@/components/admin/Breadcrumb';
import { Button } from '@/components/ui/Button';
import AppNavbar from '@/components/features/AppNavbar';
import AppSidebar from '@/components/features/AppSidebar';

export default function Layout({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-base text-muted">
        Loading editorial workspace...
      </div>
    );
  }

  const isStaff = user?.role === 'editor' || user?.role === 'admin';

  if (!isAuthenticated || !isStaff) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md rounded-md border border-line bg-white p-8 text-center">
          <ShieldAlert className="mx-auto size-10 text-brand" aria-hidden />
          <h1 className="mt-4 text-xl font-semibold text-ink">Editorial Access Required</h1>
          <p className="mt-2 text-base text-muted">
            Sign in with an editor or administrator account to access the CAMNOI management dashboard.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button href="/login">Sign in</Button>
            <Button href="/" variant="outline">
              Back to site
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      {/* Fixed Collapsible Sidebar */}
      <AppSidebar isCollapsed={isCollapsed} onToggleCollapse={() => setIsCollapsed((prev) => !prev)} />

      {/* Main Content */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-200 ${isCollapsed ? 'md:pl-20' : 'md:pl-64'}`}
      >
        <AppNavbar user={user} />
        <main className="flex-1 p-6">
          <Breadcrumb />
          {children}
        </main>
      </div>
    </div>
  );
}
