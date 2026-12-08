import type { Metadata } from "next";
import { NewsCard } from "@/components/features/NewsCard";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { newsArticles } from "@/lib/data/news";

export const metadata: Metadata = { title: "Conference news" };

export default function NewsPage() {
  return (
    <>
      <PageHero title="Stay informed: latest conference news" description="Official notices on submission, program updates, and registration." />
      <Section tone="surface">
        <div className="grid gap-6 md:grid-cols-2">{newsArticles.map((article) => <NewsCard key={article.slug} article={article} />)}</div>
      </Section>
    </>
  );
}
