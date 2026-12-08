import Link from 'next/link';
import { footerColumns } from '@/lib/data/site';
import { Container } from '@/components/ui/Container';
import BrandLogo from '../features/BrandLogo';

export function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-300">
      <Container className="grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <BrandLogo />
          <p className="mt-3 max-w-xs">Discover knowledge. Advance research. A global home for ideas that matter.</p>
        </div>
        {footerColumns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="font-medium text-white">{title}</p>
            <ul className="mt-4 space-y-2.5">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-white/10 py-5 text-center text-slate-400">
        © 2026 CAMNOI. All rights reserved.
      </div>
    </footer>
  );
}
