import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShieldCheck, TrendingUp, Unlock, type LucideIcon } from 'lucide-react';
import { ResearchBrowseClient } from '@/components/features/ResearchBrowseClient';
import { Section } from '@/components/ui/Section';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = {
  title: 'Explore research',
  description: 'Browse peer-reviewed papers across engineering, computing, health, environment, and social sciences.',
};

interface Highlight {
  label: string;
  icon: LucideIcon;
}

const HIGHLIGHTS: Highlight[] = [
  { label: 'Peer-reviewed', icon: ShieldCheck },
  { label: 'Open access', icon: Unlock },
  { label: 'Ranked by citations', icon: TrendingUp },
];

export default function ResearchBrowsePage() {
  return (
    <Section tone="surface" className="min-h-[90vh]">
      <PageHeader
        title="Explore peer-reviewed research"
        description="Search published manuscripts, filter by discipline or journal, and discover open-access science."
      >
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Highlights">
          {HIGHLIGHTS.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-base text-ink"
            >
              <Icon className="size-4 text-brand" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </PageHeader>

      <div className="mt-8">
        <Suspense fallback={<div className="text-base text-muted">Loading research catalog...</div>}>
          <ResearchBrowseClient />
        </Suspense>
      </div>
    </Section>
  );
}
