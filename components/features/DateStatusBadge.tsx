import type { DateStatus } from "@/lib/data/conference";
import { Badge } from "@/components/ui/Badge";

const toneByStatus = { Completed: "success", "Closing soon": "warning", Upcoming: "brand" } as const;

export function DateStatusBadge({ status }: { status: DateStatus }) {
  return <Badge tone={toneByStatus[status]}>{status}</Badge>;
}
