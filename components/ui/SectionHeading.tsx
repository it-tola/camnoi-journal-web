import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: { label: string; href: string };
}

export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-lg text-muted">{description}</p>}
      </div>
      {action && (
        <Link href={action.href} className="inline-flex shrink-0 items-center gap-1 font-medium text-brand hover:underline">
          {action.label} <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
