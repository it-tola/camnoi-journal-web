import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Quote } from "lucide-react";
import { PublicationCard } from "@/components/features/PublicationCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { DetailList } from "@/components/ui/DetailList";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublicationBySlug, publications } from "@/lib/data/publications";

interface ResearchPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return publications.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ResearchPageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: getPublicationBySlug(slug)?.title ?? "Research paper" };
}

export default async function ResearchPaperPage({ params }: ResearchPageProps) {
  const { slug } = await params;
  const publication = getPublicationBySlug(slug);
  if (!publication) notFound();

  const { title, category, authors, affiliation, publishedOn, abstract, tags, citations, journal, doi, openAccess } = publication;
  const relatedPublications = publications.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <>
      <section className="border-b border-line">
        <Container className="py-10">
          <nav aria-label="Breadcrumb" className="text-muted">
            <Link href="/" className="hover:text-ink">Home</Link> / <Link href="/#featured-research" className="hover:text-ink">Research</Link> / <span className="text-ink">{category}</span>
          </nav>
          <div className="mt-5 flex items-center gap-3"><Badge tone="brand">{category}</Badge>{openAccess && <Badge tone="success">Open access</Badge>}</div>
          <h1 className="mt-4 max-w-4xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
          <p className="mt-4 text-lg font-medium">{authors}</p>
          <p className="text-muted">{affiliation}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button><Download className="size-4" aria-hidden />Download PDF</Button>
            <Button variant="outline"><Quote className="size-4" aria-hidden />Cite this paper</Button>
          </div>
        </Container>
      </section>

      <Section tone="surface">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <Card className="p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">Abstract</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed">{abstract}</p>
            <h2 className="mt-8 text-lg font-semibold">Keywords</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{tags.map((tag) => <li key={tag}><Badge>{tag}</Badge></li>)}</ul>
          </Card>
          <Card as="div" className="p-6 lg:sticky lg:top-24">
            <h2 className="mb-2 text-lg font-semibold">Article information</h2>
            <DetailList items={[{ label: "Journal", value: journal }, { label: "Published", value: publishedOn }, { label: "DOI", value: doi }, { label: "Citations", value: String(citations) }]} />
          </Card>
        </div>
      </Section>

      <Section>
        <SectionHeading title="Related research" />
        <div className="grid gap-6 md:grid-cols-3">{relatedPublications.map((related) => <PublicationCard key={related.slug} publication={related} />)}</div>
      </Section>
    </>
  );
}
