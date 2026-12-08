import Image from 'next/image';
import type { ReactNode } from 'react';
import { Container } from './Container';

interface PageHeroProps {
  title: string;
  eyebrow?: string;
  description?: string;
  caption?: string;
  align?: 'left' | 'center';
  hasBackgroundImage?: boolean;
  actions?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}

export function PageHero({
  title,
  eyebrow,
  description,
  caption,
  align = 'left',
  hasBackgroundImage = false,
  actions,
  aside,
  children,
}: PageHeroProps) {
  const isCentered = align === 'center';

  return (
    <section className="relative isolate min-h-80 overflow-hidden bg-navy text-white">
      {hasBackgroundImage && (
        <>
          <Image src="/images/angkor-hero.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />

          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-navy/80 via-navy/65 to-navy/90" />
        </>
      )}

      <Container
        className={`grid min-h-80 items-center gap-12 py-16 sm:py-24 ${aside ? 'lg:grid-cols-[1fr_22rem]' : ''}`}
      >
        <div className={isCentered ? 'mx-auto max-w-4xl text-center' : 'max-w-3xl'}>
          {eyebrow && (
            <p className="mb-8 inline-block rounded-full border border-amber-300/40 px-4 py-1.5 text-[14px] font-medium uppercase tracking-wider text-[#E7C790]">
              {eyebrow}
            </p>
          )}

          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-5xl">{title}</h1>

          {description && <p className="mt-5 text-lg text-slate-200">{description}</p>}

          {children}

          {actions && (
            <div className={`mt-8 flex flex-wrap gap-3 ${isCentered ? 'justify-center' : ''}`}>{actions}</div>
          )}

          {caption && <p className="mt-12 text-[14px] uppercase tracking-widest text-slate-300">{caption}</p>}
        </div>

        {aside}
      </Container>
    </section>
  );
}
