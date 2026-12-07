import type { Metadata } from "next";
import { PersonCard } from "@/components/features/PersonCard";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { Tabs } from "@/components/ui/Tabs";
import { committeeGroups } from "@/lib/data/conference";

export const metadata: Metadata = { title: "Committees & speakers" };

export default function CommitteesPage() {
  const tabItems = committeeGroups.map(({ id, label, people }) => ({
    id,
    label,
    content: <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{people.map((person) => <PersonCard key={person.name} {...person} />)}</div>,
  }));

  return (
    <>
      <PageHero title="Committees & speakers" description="Distinguished keynote speakers, conference chairs, and international committee members guiding the conference." />
      <Section tone="surface"><Tabs items={tabItems} /></Section>
    </>
  );
}
