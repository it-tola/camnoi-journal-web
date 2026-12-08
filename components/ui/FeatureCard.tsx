import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";
import { IconTile } from "./IconTile";

export interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function FeatureCard({ icon, title, description }: FeatureItem) {
  return (
    <Card className="h-full p-6">
      <IconTile icon={icon} />
      <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-muted">{description}</p>
    </Card>
  );
}
