import type { ReactNode } from "react";
import { Container } from "./Container";

type SectionTone = "white" | "surface" | "navy";

const toneClassNames: Record<SectionTone, string> = {
  white: "bg-white",
  surface: "bg-surface",
  navy: "bg-navy text-white",
};

interface SectionProps {
  children: ReactNode;
  id?: string;
  tone?: SectionTone;
}

export function Section({ children, id, tone = "white" }: SectionProps) {
  return (
    <section id={id} className={`scroll-mt-32 py-16 ${toneClassNames[tone]}`}>
      <Container>{children}</Container>
    </section>
  );
}
