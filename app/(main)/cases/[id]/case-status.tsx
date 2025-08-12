import { Badge } from "@/components/ui/badge";
import { Dot } from "@/components/ui/dot";
import { CaseStatuses } from "@/lib/enum-values";
import { cn, getCaseStatusLabel } from "@/lib/utils";
import type { CaseStatus } from "@/types/cases";

export function CaseStatus({ status, className }: { status: CaseStatus; className?: string }) {
  const statusLabel = getCaseStatusLabel(status);

  return (
    <Badge
      variant="ghost"
      className={cn(
        "gap-2 text-sm",
        {
          "bg-secondary text-primary": status === CaseStatuses.Active,
          "bg-success/10 text-success": status === CaseStatuses.Closed,
        },
        className,
      )}
    >
      <Dot className="size-2!" />
      {statusLabel}
    </Badge>
  );
}
