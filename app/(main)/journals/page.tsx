import type { Metadata } from "next";
import { JournalsDirectoryClient } from "@/components/features/JournalsDirectoryClient";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Journals",
  description: "Explore CAMNOI peer-reviewed journals across science, engineering, health, environment, social sciences, and business.",
};

export default function JournalsPage() {
  return (
    <>
      <PageHero
        title="CAMNOI Peer-Reviewed Journals"
        description="Browse our specialized academic journals, explore published issues, or submit your manuscript to a matching editorial board."
      />
      <Section tone="surface">
        <JournalsDirectoryClient />
      </Section>
    </>
  );
}
