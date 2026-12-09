'use client';

import { useEffect, useState } from 'react';
import { publicationService } from '@/services/publicationService';
import type { PublicationItem } from '@/services/types';
import { PublicationCard } from '@/components/features/PublicationCard';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function HomeResearchSections() {
  const [latest, setLatest] = useState<PublicationItem[]>([]);
  const [popular, setPopular] = useState<PublicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    void Promise.all([
      publicationService.getAll({ sort: 'latest', per_page: 3 }),
      publicationService.getAll({ sort: 'popular', per_page: 3 }),
    ])
      .then(([latestRes, popularRes]) => {
        if (!active) return;
        setLatest(latestRes.items);
        setPopular(popularRes.items);
      })
      .catch(() => {
        if (!active) return;
        setLatest([]);
        setPopular([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Section id="featured-research">
        <SectionHeading
          title="Research that moves the world forward"
          description="Explore featured work across disciplines and perspectives."
          action={{ label: 'Latest research', href: '#latest' }}
        />
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
              <Card key={index} className="h-64 animate-pulse bg-white p-6">
                {null}
              </Card>
            ))}
          </div>
        ) : latest.length === 0 ? (
          <EmptyState
            title="No research papers published yet"
            description="Published manuscripts will appear here once editorial review is complete."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {latest.map((publication) => (
              <PublicationCard key={publication.slug} publication={publication} />
            ))}
          </div>
        )}
      </Section>

      <Section id="latest" tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionHeading title="Latest publications" />
            {isLoading ? (
              <div className="space-y-6" aria-busy="true">
                {Array.from({ length: 2 }, (_, index) => (
                  <Card key={index} className="h-48 animate-pulse bg-white p-6">
                    {null}
                  </Card>
                ))}
              </div>
            ) : latest.length === 0 ? (
              <EmptyState title="No latest publications" description="Check back soon for newly published papers." />
            ) : (
              <div className="space-y-6">
                {latest.map((publication) => (
                  <PublicationCard key={publication.slug} publication={publication} />
                ))}
              </div>
            )}
          </div>
          <div>
            <SectionHeading title="Popular research" />
            {isLoading ? (
              <div className="space-y-6" aria-busy="true">
                {Array.from({ length: 2 }, (_, index) => (
                  <Card key={index} className="h-48 animate-pulse bg-white p-6">
                    {null}
                  </Card>
                ))}
              </div>
            ) : popular.length === 0 ? (
              <EmptyState title="No popular research yet" description="Most-cited papers will appear here." />
            ) : (
              <div className="space-y-6">
                {popular.map((publication) => (
                  <PublicationCard key={publication.slug} publication={publication} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
