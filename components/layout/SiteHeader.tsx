import Link from 'next/link';
import { Menu } from 'lucide-react';
import { primaryNavigation } from '@/lib/data/site';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { HeaderAuthControls } from './HeaderAuthControls';
import Image from 'next/image';
import BRAND_LOGO from '@/public/images/camnoi.png';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <div className="flex items-center gap-2">
            <Image src={BRAND_LOGO} alt="branding_logo" className="size-12" />
            <div className="leading-5">
              <h1 className="text-[18px] font-semibold text-brand">CAMNOI</h1>
              <p className="text-xs text-muted">Journal Platform</p>
            </div>
          </div>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 text-muted md:flex">
          {primaryNavigation.map(({ label, href }) => (
            <Link key={label} href={href} className="transition-colors hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <HeaderAuthControls />
          <Button href="/submit">Publish research</Button>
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
            </nav>
          </details>
        </div>
      </Container>
    </header>
  );
}
