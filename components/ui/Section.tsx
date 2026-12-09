import type { ReactNode } from 'react';
import { Container } from './Container';

type SectionTone = 'white' | 'surface' | 'navy' | 'darkblue';

const toneClassNames: Record<SectionTone, string> = {
  white: 'bg-white',
  surface: 'bg-surface',
  navy: 'bg-navy text-white',
  darkblue: 'bg-[#0D233E] text-white',
};

interface SectionProps {
  children: ReactNode;
  id?: string;
  tone?: SectionTone;
  className?: string;
}

export function Section({ children, id, tone = 'white', className = '' }: SectionProps) {
  return (
    <section id={id} className={`scroll-mt-32 py-16 ${toneClassNames[tone]} ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}
