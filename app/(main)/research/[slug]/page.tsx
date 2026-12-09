import type { Metadata } from 'next';
import { ResearchDetailClient } from '@/components/features/ResearchDetailClient';

interface ResearchPageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: 'Research paper',
};

export default async function ResearchPaperPage({ params }: ResearchPageProps) {
  const { slug } = await params;

  return <ResearchDetailClient slug={slug} />;
}
