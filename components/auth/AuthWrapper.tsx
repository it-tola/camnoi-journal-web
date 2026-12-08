import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface AuthWrapperProps {
  title: string;
  subtitle: string;
  illustrationUrl: string | StaticImageData;
  illustrationAlt: string;
  panelTitle: string;
  panelDescription: string;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  children: ReactNode;
}

export function AuthWrapper({
  title,
  subtitle,
  illustrationUrl,
  illustrationAlt,
  panelTitle,
  panelDescription,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthWrapperProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4 sm:p-6 lg:p-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-white shadow-xl lg:grid-cols-2">
        {/* Left Column: Illustration & Platform Context */}
        <div className="hidden flex-col justify-between bg-linear-to-br from-navy via-brand-dark to-brand p-10 text-white lg:flex">
          <div>
            <span className="inline-block rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide uppercase">
              CAMNOI Research Platform
            </span>
          </div>

          <div className="my-8 flex items-center justify-center">
            <Image
              src={illustrationUrl}
              alt={illustrationAlt}
              width={400}
              height={300}
              className="max-h-72 w-auto object-contain drop-shadow-lg"
              priority
            />
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{panelTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{panelDescription}</p>
          </div>
        </div>

        {/* Right Column: Brand Logo & Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <div className="mb-6 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/camnoi.png"
                alt="CAMNOI"
                width={140}
                height={40}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Home
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          </div>

          {children}

          <p className="mt-6 text-center text-sm text-muted">
            {footerPrompt}{' '}
            <Link href={footerLinkHref} className="font-semibold text-brand hover:text-brand-dark">
              {footerLinkLabel}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
