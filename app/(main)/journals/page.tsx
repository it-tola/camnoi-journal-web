import type { Metadata } from 'next';
import { JournalsDirectoryClient } from '@/components/features/JournalsDirectoryClient';
import { JournalsHeader } from '@/components/features/JournalsHeader';
import { Section } from '@/components/ui/Section';

export const metadata: Metadata = {
  title: 'Journals',
  description:
    'Explore CAMNOI peer-reviewed journals across science, engineering, health, environment, social sciences, and business.',
};

export default function JournalsPage() {
  return (
    <Section tone="surface" className="min-h-[90vh]">
      <JournalsHeader />
      <div className="mt-10">
        <JournalsDirectoryClient />
      </div>
    </Section>
  );
}
