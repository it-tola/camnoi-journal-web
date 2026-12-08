'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { conferenceNavigation } from '@/lib/data/site';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

export function ConferenceNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Conference" className="sticky top-16 z-20 border-b border-line bg-white">
      <Container className="flex items-center gap-2 overflow-x-auto">
        {conferenceNavigation.map(({ label, href }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 border-b-2 px-3 py-0.5 font-medium transition-colors ${isActive ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'}`}
            >
              {label}
            </Link>
          );
        })}
        <Button variant="outline" href="/conference/registration" className="my-2 ml-auto shrink-0 py-1.5! px-3!">
          Register now
        </Button>
      </Container>
    </nav>
  );
}
