import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResearchBrowseClient } from '@/components/features/ResearchBrowseClient';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';

export const metadata: Metadata = {
  title: 'Explore research',
  description: 'Browse peer-reviewed papers across engineering, computing, health, environment, and social sciences.',
};

export default function ResearchBrowsePage() {
  return (
    <>
      <PageHero
        title="Explore peer-reviewed research"
        description="Search published manuscripts, filter by discipline or journal, and discover open-access science."
      />
      <Section tone="surface">
        <Suspense fallback={<div className="text-muted">Loading research catalog...</div>}>
          <ResearchBrowseClient />
        </Suspense>
      </Section>
    </>
  );
}
