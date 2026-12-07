import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckList } from "@/components/ui/CheckList";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { paperTemplates, reviewProcess, submissionGuidelines, topicTracks } from "@/lib/data/conference";

export const metadata: Metadata = { title: "Call for papers" };

export default function CallForPapersPage() {
  return (
    <>
      <PageHero title="Call for papers" description="Original, unpublished manuscripts are invited across engineering, computing, communications, and sustainable development." actions={<Button href="/submit">Submit a paper</Button>} />
      <Section>
        <SectionHeading title="Conference topics & research tracks" description="Technical and interdisciplinary themes welcomed at the conference." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{topicTracks.map((track) => <FeatureCard key={track.title} {...track} />)}</div>
      </Section>
      <Section tone="surface">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6"><h2 className="mb-4 text-xl font-semibold">Paper submission guidelines</h2><CheckList items={submissionGuidelines} /></Card>
          <Card className="p-6"><h2 className="mb-4 text-xl font-semibold">Review process & publication</h2><CheckList items={reviewProcess} /></Card>
        </div>
      </Section>
      <Section>
        <SectionHeading title="Downloadable paper templates" description="Prepare your manuscript using the official templates." />
        <ul className="grid gap-4 md:grid-cols-2">
          {paperTemplates.map((template) => (
            <Card key={template} as="li" className="flex items-center gap-4 p-5"><FileText className="size-6 text-brand" aria-hidden /><span className="flex-1 font-medium">{template}</span><a href="#" className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline"><Download className="size-4" aria-hidden />Download</a></Card>
          ))}
        </ul>
      </Section>
    </>
  );
}
