import { Card } from "@/components/ui/Card";

interface PersonCardProps {
  name: string;
  role: string;
  affiliation: string;
}

function getInitials(fullName: string): string {
  return fullName.replace(/^(Prof\.|Dr\.)\s*/, "").split(" ").map((part) => part[0]).slice(0, 2).join("");
}

export function PersonCard({ name, role, affiliation }: PersonCardProps) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-md bg-brand-soft text-lg font-semibold text-brand">{getInitials(name)}</span>
      <div>
        <p className="font-semibold">{name}</p>
        <p className="text-brand">{role}</p>
        <p className="text-muted">{affiliation}</p>
      </div>
    </Card>
  );
}
