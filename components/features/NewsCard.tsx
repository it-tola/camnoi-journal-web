import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { NewsArticle } from "@/lib/data/news";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function NewsCard({ article }: { article: NewsArticle }) {
  const { slug, title, category, publishedOn, summary } = article;
  return (
    <Card as="article" className="flex h-full flex-col p-6">
      <div className="flex items-center gap-3 text-muted"><Badge tone="brand">{category}</Badge>{publishedOn}</div>
      <h3 className="mt-4 text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-muted">{summary}</p>
      <Link href={`/conference/news/${slug}`} className="mt-auto inline-flex items-center gap-1 pt-5 font-medium text-brand hover:underline">Read more <ArrowUpRight className="size-4" aria-hidden /></Link>
    </Card>
  );
}
