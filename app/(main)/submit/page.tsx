import type { Metadata } from "next";
import { LifeBuoy, Scale } from "lucide-react";
import { SubmissionFormClient } from "@/components/features/SubmissionFormClient";
import { Card } from "@/components/ui/Card";
import { CheckList } from "@/components/ui/CheckList";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Submit your research" };

export default function SubmitPage() {
  return (
    <>
      <PageHero title="Share your research with the world." description="Complete the submission form below and upload your manuscript for independent editorial review." />
      <Section tone="surface">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <SubmissionFormClient />
          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Before you start</h2>
              <CheckList items={["A complete manuscript", "Accurate author details", "Funding and ethics declarations"]} />
            </Card>
            <Card className="flex gap-3 p-6"><Scale className="mt-1 size-5 shrink-0 text-brand" aria-hidden /><p className="text-muted"><strong className="block text-ink">Fairly reviewed</strong>Payment never influences the acceptance decision.</p></Card>
            <Card className="flex gap-3 p-6"><LifeBuoy className="mt-1 size-5 shrink-0 text-brand" aria-hidden /><p className="text-muted"><strong className="block text-ink">Need guidance?</strong>Our author support team can help prepare your manuscript.</p></Card>
          </aside>
        </div>
      </Section>
    </>
  );
}
