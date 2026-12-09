'use client';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { primaryNavigation } from '@/lib/data/site';
import { Container } from '@/components/ui/Container';
import { HeaderAuthControls } from './HeaderAuthControls';
import BrandLogo from '../features/BrandLogo';
import { useAuth } from '@/context/AuthContext';
const PUBLISH_LINK_CLASS_NAME =
  'hidden items-center rounded-md border border-brand px-4 py-2 text-base font-medium text-brand transition-colors hover:bg-brand hover:text-white sm:inline-flex';

export function SiteHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <BrandLogo />
        <nav aria-label="Primary" className="hidden items-center gap-7 text-muted md:flex">
          {primaryNavigation.map(({ label, href }) => (
            <Link key={label} href={href} className="transition-colors hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user && user.role != 'researcher' && (
            <Link href="/submit" className={PUBLISH_LINK_CLASS_NAME}>
              Publish research
            </Link>
          )}
          <HeaderAuthControls />
          <details className="relative md:hidden">
            <summary
              aria-label="Open menu"
              className="flex cursor-pointer list-none items-center rounded-md border border-line p-3"
            >
              <Menu className="size-5" aria-hidden />
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 mt-2 flex w-56 flex-col rounded-md border border-line bg-white p-2 shadow-lg"
            >
              {primaryNavigation.map(({ label, href }) => (
                <Link key={label} href={href} className="rounded-md px-3 py-2.5 hover:bg-surface">
                  {label}
                </Link>
              ))}
              <Link href="/submit" className="rounded-md px-3 py-2.5 font-medium text-brand hover:bg-surface">
                Publish research
              </Link>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  );
}
