import type { Metadata } from 'next';
import { ResearchDetailClient } from '@/components/features/ResearchDetailClient';
import { getPublicationBySlug, publications } from '@/lib/data/publications';
import type { PublicationItem } from '@/services/types';

interface ResearchPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return publications.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ResearchPageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: getPublicationBySlug(slug)?.title ?? 'Research paper' };
}

export default async function ResearchPaperPage({ params }: ResearchPageProps) {
  const { slug } = await params;
  const staticPub = getPublicationBySlug(slug);

  const initialPublication: PublicationItem | null = staticPub
    ? {
        id: 0,
        slug: staticPub.slug,
        title: staticPub.title,
        category: staticPub.category,
        authors: staticPub.authors,
        affiliation: staticPub.affiliation,
        published_on: staticPub.publishedOn,
        abstract: staticPub.abstract,
        tags: staticPub.tags,
        citations: staticPub.citations,
        journal: staticPub.journal,
        doi: staticPub.doi,
        open_access: staticPub.openAccess,
        has_pdf: false,
      }
    : null;

  return <ResearchDetailClient slug={slug} initialPublication={initialPublication} />;
}
