import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { NewsCard } from "@/components/features/NewsCard";
import { Badge } from "@/components/ui/Badge";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getNewsArticleBySlug, newsArticles } from "@/lib/data/news";

interface NewsArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return newsArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: NewsArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: getNewsArticleBySlug(slug)?.title ?? "News" };
}

export default async function NewsArticlePage({ params }: NewsArticlePageProps) {
  const { slug } = await params;
  const article = getNewsArticleBySlug(slug);
  if (!article) notFound();

  const relatedArticles = newsArticles.filter((item) => item.slug !== slug).slice(0, 2);

  return (
    <>
      <Section>
        <div className="mx-auto max-w-3xl">
          <Link href="/conference/news" className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />Back to news</Link>
          <div className="mt-6 flex items-center gap-3 text-muted"><Badge tone="brand">{article.category}</Badge>{article.publishedOn}</div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{article.title}</h1>
          <div className="mt-8 space-y-5 text-lg">{article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
      </Section>
      <Section tone="surface">
        <SectionHeading title="Related announcements" />
        <div className="grid gap-6 md:grid-cols-2">{relatedArticles.map((related) => <NewsCard key={related.slug} article={related} />)}</div>
      </Section>
    </>
  );
}
