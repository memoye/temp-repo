import { Badge } from "@/components/ui/badge";
import { TaskStatuses } from "@/lib/enum-values";
import { cn } from "@/lib/utils";
import { TaskStatus } from "@/types/tasks";
import { AlertCircleIcon, CheckCheckIcon, ClockIcon, ListIcon } from "lucide-react";

const TASK_STATUS_CONFIG = {
  [TaskStatuses.Todo]: {
    label: "Todo",
    icon: (
      <ListIcon className="box-content size-4 rounded-md bg-muted text-muted-foreground" />
    ),
  },
  [TaskStatuses.NotStarted]: {
    label: "Not Started",
    icon: (
      <AlertCircleIcon className="box-content size-4 rounded-md bg-destructive/10 text-destructive" />
    ),
  },
  [TaskStatuses.InProgress]: {
    label: "In Progress",
    icon: <ClockIcon className="box-content size-4 rounded-md bg-warning/10 text-warning" />,
  },
  [TaskStatuses.Completed]: {
    label: "Completed",
    icon: (
      <CheckCheckIcon className="box-content size-4 rounded-md bg-success/10 text-success" />
    ),
  },
};
export function TaskStatusBadge({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  const { icon, label } = TASK_STATUS_CONFIG[status];

  return (
    <Badge
      variant={"ghost"}
      className={cn(
        "h-5 gap-0.5 rounded-sm border-none px-1.5 text-[10px] font-medium capitalize",
        {
          "bg-muted text-muted-foreground": status === TaskStatuses.Todo,
          "bg-destructive/10 text-destructive": status === TaskStatuses.NotStarted,
          "bg-warning/10 text-warning": status === TaskStatuses.InProgress,
          "bg-primary/10 text-success": status === TaskStatuses.Completed,
        },
        className,
      )}
    >
      {icon}
      {label}
    </Badge>
  );
}
