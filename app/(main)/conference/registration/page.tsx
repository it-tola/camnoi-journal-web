import type { Metadata } from "next";
import { RegistrationFormClient } from "@/components/features/RegistrationFormClient";
import { Card } from "@/components/ui/Card";
import { DetailList } from "@/components/ui/DetailList";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { registrationFees } from "@/lib/data/conference";

export const metadata: Metadata = { title: "Conference registration" };

export default function RegistrationPage() {
  return (
    <>
      <PageHero title="Conference registration" description="Select your participant category and complete registration for on-site or online attendance." />
      <Section tone="surface">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <RegistrationFormClient />
          <Card className="p-6 lg:sticky lg:top-24"><h2 className="mb-2 text-lg font-semibold">Registration fees (USD)</h2><DetailList items={registrationFees} /></Card>
        </div>
      </Section>
    </>
  );
}
