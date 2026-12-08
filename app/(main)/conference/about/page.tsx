import type { Metadata } from "next";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { conference, objectives, pillars } from "@/lib/data/conference";

export const metadata: Metadata = { title: "About the conference" };

export default function AboutPage() {
  return (
    <>
      <PageHero hasBackgroundImage title="Advancing research for sustainable development" description={`${conference.name} is a hybrid forum in Phnom Penh connecting global scholars, researchers, and industry pioneers.`} />
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Conference overview & objectives</h2>
            <p className="mt-4 text-lg text-muted">Held from 18-20 December 2026 in a flexible hybrid format, the conference provides a peer-reviewed platform for foundational theory, experimental breakthroughs, and deployable systems.</p>
            <p className="mt-4 text-muted">It bridges academic rigor with real-world impact, emphasizing clean energy, resilient computing, and ubiquitous connectivity.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">{objectives.map((objective) => <FeatureCard key={objective.title} {...objective} />)}</div>
        </div>
      </Section>
      <Section tone="surface">
        <SectionHeading title="Research focus areas" description="Three interdisciplinary domains anchor the conference." />
        <div className="grid gap-6 md:grid-cols-3">{pillars.map((pillar) => <FeatureCard key={pillar.title} {...pillar} />)}</div>
      </Section>
    </>
  );
}
