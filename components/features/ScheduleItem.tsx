import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface ScheduleItemProps {
  time: string;
  title: string;
  speaker: string;
  type: string;
}

export function ScheduleItem({ time, title, speaker, type }: ScheduleItemProps) {
  return (
    <Card as="li" className="flex flex-wrap items-center gap-x-6 gap-y-2 p-5">
      <span className="w-16 font-semibold text-brand">{time}</span>
      <div className="min-w-60 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-muted">{speaker}</p>
      </div>
      <Badge tone="brand">{type}</Badge>
    </Card>
  );
}
