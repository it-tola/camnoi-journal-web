import { Briefcase, Cpu, FlaskConical, HeartPulse, Leaf, Users, type LucideIcon } from 'lucide-react';
import { JournalsIllustration } from '@/components/illustrations/JournalsIllustration';
import { Button } from '@/components/ui/Button';

interface Discipline {
  label: string;
  icon: LucideIcon;
}

const DISCIPLINES: Discipline[] = [
  { label: 'Science', icon: FlaskConical },
  { label: 'Engineering', icon: Cpu },
  { label: 'Health', icon: HeartPulse },
  { label: 'Environment', icon: Leaf },
  { label: 'Social Sciences', icon: Users },
  { label: 'Business', icon: Briefcase },
];

export function JournalsHeader() {
  return (
    <header className="grid items-center gap-10 lg:grid-cols-[1fr_22rem]">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Peer-Reviewed Journals</h1>

        <p className="mt-5 max-w-2xl text-lg text-black/90">
          Browse our specialized academic journals, explore published issues, or submit your manuscript to a matching
          editorial board.
        </p>

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Disciplines covered">
          {DISCIPLINES.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-base text-ink"
            >
              <Icon className="size-4 text-brand" aria-hidden />
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Button href="/submit">Submit manuscript</Button>
        </div>
      </div>

      <JournalsIllustration className="hidden w-full lg:block" />
    </header>
  );
}
