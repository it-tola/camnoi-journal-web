import Image from 'next/image';
import type { ReactNode } from 'react';
import { Container } from './Container';

interface PageHeroProps {
  title: string;
  description?: string;
  align?: 'left' | 'center';
  hasBackgroundImage?: boolean;
  actions?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}

export function PageHero({
  title,
  description,
  align = 'left',
  hasBackgroundImage = false,
  actions,
  aside,
  children,
}: PageHeroProps) {
  const isCentered = align === 'center';
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      {hasBackgroundImage && (
        <>
          <Image src="/images/angkor-hero.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-navy/80 via-navy/65 to-navy/90" />
        </>
      )}
      <Container className={`grid items-center gap-12 py-16 sm:py-24 ${aside ? 'lg:grid-cols-[1fr_22rem]' : ''}`}>
        <div className={isCentered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
          {description && <p className="mt-5 text-lg text-slate-200">{description}</p>}
          {children}
          {actions && (
            <div className={`mt-8 flex flex-wrap gap-3 ${isCentered ? 'justify-center' : ''}`}>{actions}</div>
          )}
        </div>
        {aside}
      </Container>
    </section>
  );
}
