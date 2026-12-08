import type { LucideIcon } from "lucide-react";

export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
