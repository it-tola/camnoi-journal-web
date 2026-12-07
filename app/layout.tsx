import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { AppProviders } from '@/components/providers/AppProviders';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'CAMNOI - Discover knowledge. Advance research.', template: '%s | CAMNOI' },
  description:
    'Explore peer-reviewed research, join the CAMNOI Conference, and publish your work with independent editorial review.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
