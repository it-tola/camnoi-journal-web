"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { publicationService } from "@/services/publicationService";
import type { PublicationItem } from "@/services/types";
import { PublicationCard } from "@/components/features/PublicationCard";
import { ResearchPaperActions } from "@/components/features/ResearchPaperActions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { DetailList } from "@/components/ui/DetailList";
import { EmptyState } from "@/components/ui/EmptyState";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface ResearchDetailClientProps {
  slug: string;
}

export function ResearchDetailClient({ slug }: ResearchDetailClientProps) {
  const [publication, setPublication] = useState<PublicationItem | null>(null);
  const [relatedPublications, setRelatedPublications] = useState<PublicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([
      publicationService.get(slug),
      publicationService.getAll({ per_page: 4 }).catch(() => ({ items: [] as PublicationItem[] })),
    ])
      .then(([data, relatedRes]) => {
        if (!active) return;
        setPublication(data);
        setRelatedPublications(relatedRes.items.filter((item) => item.slug !== slug).slice(0, 3));
        setNotFoundError(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFoundError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <Section tone="surface">
        <Card className="p-8 text-muted">Loading research article...</Card>
      </Section>
    );
  }

  if (notFoundError || !publication) {
    return (
      <Section tone="surface">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-semibold text-ink">Article not found</h1>
          <p className="mt-2 text-muted">This publication may have been moved or is not yet published.</p>
          <div className="mt-5">
            <Button href="/research">Browse all research</Button>
          </div>
        </Card>
      </Section>
    );
  }

  const category = publication.category ?? "Research";
  const journal = publication.journal ?? "CAMNOI Journal";
  const publishedOn = publication.published_on ?? "2026";
  const tags = publication.tags ?? [];

  return (
    <>
      <section className="border-b border-line">
        <Container className="py-10">
          <nav aria-label="Breadcrumb" className="text-muted">
            <Link href="/" className="hover:text-ink">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/research" className="hover:text-ink">
              Research
            </Link>{" "}
            / <span className="text-ink">{category}</span>
          </nav>

          <div className="mt-5 flex items-center gap-3">
            <Badge tone="brand">{category}</Badge>
            {publication.open_access && <Badge tone="success">Open access</Badge>}
          </div>

          <h1 className="mt-4 max-w-4xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {publication.title}
          </h1>
          <p className="mt-4 text-lg font-medium">{publication.authors}</p>
          <p className="text-muted">{publication.affiliation}</p>

          <ResearchPaperActions
            slug={publication.slug}
            title={publication.title}
            authors={publication.authors}
            journal={journal}
            publishedOn={publishedOn}
            doi={publication.doi}
            hasPdf={publication.has_pdf}
          />
        </Container>
      </section>

      <Section tone="surface">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <Card className="p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">Abstract</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed">{publication.abstract}</p>

            {tags.length > 0 && (
              <>
                <h2 className="mt-8 text-lg font-semibold">Keywords</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <Badge>{tag}</Badge>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <Card as="div" className="p-6 lg:sticky lg:top-24">
            <h2 className="mb-2 text-lg font-semibold">Article information</h2>
            <DetailList
              items={[
                { label: "Journal", value: journal },
                { label: "Published", value: publishedOn },
                { label: "DOI", value: publication.doi },
                { label: "Citations", value: String(publication.citations) },
              ]}
            />
          </Card>
        </div>
      </Section>

      <Section>
        <SectionHeading title="Related research" />
        {relatedPublications.length === 0 ? (
          <EmptyState
            title="No related research papers"
            description="Browse the full research catalog to discover more publications."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {relatedPublications.map((related) => (
              <PublicationCard key={related.slug} publication={related} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
