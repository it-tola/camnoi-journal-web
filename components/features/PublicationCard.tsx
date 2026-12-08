import Link from "next/link";
import { Download, Quote } from "lucide-react";
import type { Publication } from "@/lib/data/publications";
import type { PublicationItem } from "@/services/types";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

type CardPublication = Publication | PublicationItem;

export function PublicationCard({ publication }: { publication: CardPublication }) {
  const slug = publication.slug;
  const title = publication.title;
  const category = publication.category ?? "Research";
  const authors = publication.authors;
  const affiliation = publication.affiliation;
  const abstract = publication.abstract;
  const tags = publication.tags ?? [];
  const citations = publication.citations;
  const publishedOn = "publishedOn" in publication ? publication.publishedOn : (publication.published_on ?? "");
  const openAccess = "openAccess" in publication ? publication.openAccess : publication.open_access;

  return (
    <Card as="article" className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium text-brand">{category}</span>
        {openAccess && <Badge tone="success">Open access</Badge>}
      </div>
      <h3 className="mt-3 text-xl font-semibold leading-snug tracking-tight">
        <Link href={`/research/${slug}`} className="hover:text-brand">
          {title}
        </Link>
      </h3>
      <p className="mt-3 font-medium">{authors}</p>
      <p className="text-muted">
        {affiliation}
        {publishedOn ? ` · ${publishedOn}` : ""}
      </p>
      <p className="mt-3 line-clamp-3 text-muted">{abstract}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag}>
            <Badge>{tag}</Badge>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-4 text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Quote className="size-4" aria-hidden />
          {citations} citations
        </span>
        <Link
          href={`/research/${slug}`}
          className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline"
        >
          <Download className="size-4" aria-hidden />
          View paper
        </Link>
      </div>
    </Card>
  );
}
