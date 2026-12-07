import type { Metadata } from "next";
import { DateStatusBadge } from "@/components/features/DateStatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { importantDates } from "@/lib/data/conference";

export const metadata: Metadata = { title: "Important dates" };

export default function ImportantDatesPage() {
  return (
    <>
      <PageHero title="Important dates" description="Key milestones for paper submission, peer-review notification, and conference registration." actions={<Button href="/conference/registration">Proceed to registration</Button>} />
      <Section tone="surface">
        <ol className="space-y-4">
          {importantDates.map(({ label, date, status, description }) => (
            <Card key={label} as="li" className="flex flex-wrap items-center gap-x-8 gap-y-3 p-6">
              <div className="min-w-64 flex-1"><h2 className="text-lg font-semibold">{label}</h2><p className="text-muted">{description}</p></div>
              <p className="font-semibold">{date}</p>
              <DateStatusBadge status={status} />
            </Card>
          ))}
        </ol>
      </Section>
    </>
  );
}
