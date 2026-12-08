import type { Metadata } from "next";
import { ScheduleItem } from "@/components/features/ScheduleItem";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { Tabs } from "@/components/ui/Tabs";
import { programDays } from "@/lib/data/conference";

export const metadata: Metadata = { title: "Conference program" };

export default function ProgramPage() {
  const tabItems = programDays.map(({ id, label, sessions }) => ({
    id,
    label,
    content: <ul className="space-y-4">{sessions.map((session) => <ScheduleItem key={session.title} {...session} />)}</ul>,
  }));

  return (
    <>
      <PageHero title="Conference program" description="Three days of keynote addresses, peer-reviewed sessions, and workshops in a hybrid format." />
      <Section tone="surface"><Tabs items={tabItems} /></Section>
    </>
  );
}
