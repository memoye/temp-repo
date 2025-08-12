import { Badge } from "@/components/ui/badge";
import { TaskPriorities } from "@/lib/enum-values";
import { taskPriorityOptions } from "@/lib/input-fields-options";
import { cn } from "@/lib/utils";
import { TaskPriority } from "@/types/tasks";
import { ChevronsUpIcon, EqualIcon } from "lucide-react";

export function TaskPriorityBadge({
  priority,
  className,
  hideIcon,
}: {
  priority: TaskPriority;
  className?: string;
  hideIcon?: boolean;
}) {
  return (
    <Badge
      variant={"ghost"}
      className={cn(
        "h-5 gap-0.5 rounded-sm border-none bg-transparent px-1.5 text-[10px] font-medium capitalize",
        {
          "text-accent-foreground": priority === TaskPriorities.Normal,
          "text-destructive": priority === TaskPriorities.High,
        },
        className,
      )}
      title={`Priority: ${taskPriorityOptions.find((option) => option.value === priority)?.label || "Normal"}`}
    >
      {!hideIcon
        ? {
            [TaskPriorities.Normal]: <EqualIcon className="size-2 text-accent-foreground!" />,
            [TaskPriorities.High]: <ChevronsUpIcon className="size-2 text-destructive!" />,
          }[priority] || null
        : null}
      {taskPriorityOptions.find((option) => option.value === priority)?.label || "Normal"}
    </Badge>
  );
}
