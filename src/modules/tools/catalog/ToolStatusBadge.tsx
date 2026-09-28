import { Badge } from "@/components/ui/Badge";

import type { ToolStatus } from "./types";

const labels: Record<ToolStatus, string> = {
  available: "Disponível",
  "coming-soon": "Em breve",
  planned: "Planejada",
};

export function ToolStatusBadge({ status }: { status: ToolStatus }) {
  return (
    <Badge variant={status === "available" ? "success" : "secondary"}>
      {labels[status]}
    </Badge>
  );
}
