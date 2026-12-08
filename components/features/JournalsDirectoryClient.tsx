"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import type { Journal } from "@/services/types";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

const FALLBACK_JOURNALS: Journal[] = [
  {
    id: 1,
    slug: "camnoi-science-technology",
    name: "CAMNOI Journal of Science & Technology",
    description: "Peer-reviewed research in artificial intelligence, data science, cybersecurity, and computing systems.",
    publications_count: 3,
  },
  {
    id: 2,
    slug: "camnoi-engineering-energy",
    name: "CAMNOI Journal of Engineering & Energy",
    description: "Applied engineering, renewable energy grids, smart materials, and sustainable infrastructure.",
    publications_count: 2,
  },
  {
    id: 3,
    slug: "camnoi-medicine-health",
    name: "CAMNOI Journal of Medicine & Public Health",
    description: "Clinical decision support, epidemiology, digital health, and community healthcare systems.",
    publications_count: 0,
  },
  {
    id: 4,
    slug: "camnoi-health-environment",
    name: "CAMNOI Journal of Health & Environment",
    description: "Climate resilience, water governance, biodiversity conservation, and environmental monitoring.",
    publications_count: 3,
  },
  {
    id: 5,
    slug: "camnoi-social-sciences",
    name: "CAMNOI Journal of Social Sciences & Education",
    description: "Digital inclusion, higher education, regional policy, and socioeconomic development.",
    publications_count: 1,
  },
  {
    id: 6,
    slug: "camnoi-business-innovation",
    name: "CAMNOI Journal of Business & Innovation",
    description: "Digital transformation, entrepreneurship, sustainable supply chains, and organizational strategy.",
    publications_count: 0,
  },
];

export function JournalsDirectoryClient() {
  const { journals, isLoading } = usePlatform();
  const list = journals.length > 0 ? journals : FALLBACK_JOURNALS;

  if (isLoading && journals.length === 0) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Card key={n} className="h-56 animate-pulse bg-white p-6">
            <div className="h-full w-full" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {list.map((journal) => (
        <Card key={journal.slug} as="article" className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-md bg-brand-soft text-brand">
                <BookOpen className="size-5" aria-hidden />
              </span>
              {typeof journal.publications_count === "number" && (
                <Badge tone="neutral">{journal.publications_count} papers</Badge>
              )}
            </div>

            <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink">{journal.name}</h2>
            <p className="mt-2 text-muted">
              {journal.description ?? "Peer-reviewed open-access research published by CAMNOI."}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
            <Link
              href={`/research?journal=${journal.slug}`}
              className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline"
            >
              Browse papers
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <Link href="/submit" className="font-medium text-muted hover:text-ink">
              Submit paper
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
