import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { PricingCard } from '@/components/features/PricingCard';
import { PublicationCard } from '@/components/features/PublicationCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { IconTile } from '@/components/ui/IconTile';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { disciplines, pricingPlans, trustPoints } from '@/lib/data/home';
import { featuredPublications, latestPublications, popularPublications } from '@/lib/data/publications';

export const trendingTopics = ['Artificial intelligence', 'Climate resilience', 'Public health'] as const;

export default function HomePage() {
  return (
    <>
      <PageHero
        align="center"
        hasBackgroundImage
        eyebrow="A world of research. A future of possibilities."
        title="Discover Knowledge. Advance Research. Shape the Future."
        description="Explore academic research, discover new ideas, and share your research with the world."
        caption="Angkor Wat, Cambodia · Inspired by heritage. Driven by discovery."
        actions={
          <>
            <Button href="/research">Explore Research</Button>
            <Button href="/submit" variant="outlineLight">
              Publish Your Research
            </Button>
          </>
        }
      >
        <form
          action="/research"
          role="search"
          className="mx-auto mt-9 flex max-w-3xl items-center gap-2 rounded-md bg-white p-1.5 text-ink"
        >
          <Search className="ml-3 size-5 shrink-0 text-muted" aria-hidden />
          <input
            name="q"
            type="search"
            aria-label="Search research"
            placeholder="Search research papers, authors, topics, or keywords…"
            className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-base placeholder:text-slate-400 focus:border-0 focus:outline-none!"
          />
          <Button type="submit">Search</Button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14px] text-slate-200">
          <span className="font-medium uppercase tracking-wider text-slate-400">Trending</span>
          {trendingTopics.map((topic) => (
            <Link key={topic} href={`/research?q=${topic}`} className="hover:text-white hover:underline">
              {topic}
            </Link>
          ))}
        </div>
      </PageHero>

      <section aria-label="Why CAMNOI" className="border-b border-line bg-surface">
        <Container>
          <ul className="grid gap-6 py-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
            {trustPoints.map(({ icon, title, description }) => (
              <li key={title} className="flex items-start gap-4 md:px-8 md:first:pl-0 md:last:pr-0">
                <IconTile icon={icon} />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-muted">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Section id="featured-research">
        <SectionHeading
          title="Research that moves the world forward"
          description="Explore featured work across disciplines and perspectives."
          action={{ label: 'Latest research', href: '#latest' }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {featuredPublications.map((publication) => (
            <PublicationCard key={publication.slug} publication={publication} />
          ))}
        </div>
      </Section>

      <Section id="latest" tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionHeading title="Latest publications" />
            <div className="space-y-6">
              {latestPublications.map((publication) => (
                <PublicationCard key={publication.slug} publication={publication} />
              ))}
            </div>
          </div>
          <div>
            <SectionHeading title="Popular research" />
            <div className="space-y-6">
              {popularPublications.map((publication) => (
                <PublicationCard key={publication.slug} publication={publication} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="disciplines">
        <SectionHeading
          title="Explore research by discipline"
          description="Follow your curiosity. Discover connections beyond your field."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {disciplines.map(({ icon, name, focus }) => (
            <li key={name} className="h-full">
              <Link href="#featured-research" className="group block h-full">
                <Card className="flex h-full items-center gap-4 p-5 transition-colors group-hover:border-brand">
                  <IconTile icon={icon} />

                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-muted">{focus}</span>
                  </span>

                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted transition-colors group-hover:text-brand"
                    aria-hidden
                  />
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="pricing" tone="surface">
        <SectionHeading
          title="The right support. The same academic standards."
          description="Choose the tools you need, from your first submission to institution-wide collaboration."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {pricingPlans.map((plan) => (
            <PricingCard key={plan.name} {...plan} />
          ))}
        </div>
        <p className="mt-6 rounded-md bg-brand-soft p-4 text-muted">
          <strong className="text-ink">Academic integrity is never a paid feature.</strong> Payment does not guarantee
          acceptance or publication. Priority handling applies to administrative support, not editorial decisions.
        </p>
      </Section>

      <Section tone="darkblue">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Your next discovery deserves to be shared.
            </h2>
            <p className="mt-1 text-lg text-slate-300">Bring your ideas to a global community of researchers.</p>
          </div>
          <Button href="/submit">Publish your research</Button>
        </div>
      </Section>
    </>
  );
}
