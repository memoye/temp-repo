import { Badge } from "@/components/ui/badge";
import { TaskPriorities } from "@/lib/enum-values";
import { taskPriorityOptions } from "@/lib/input-fields-options";
import { cn } from "@/lib/utils";
import { TaskPriority } from "@/types/tasks";
import { ChevronsUpIcon, EqualIcon } from "lucide-react";

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge
      variant={"ghost"}
      className={cn(
        "h-5 gap-0.5 rounded-sm border-none px-1.5 text-[10px] font-medium capitalize",
        {
          "text-accent-foreground": priority === TaskPriorities.Normal,
          "text-destructive": priority === TaskPriorities.High,
        },
      )}
      title={`Priority: ${taskPriorityOptions.find((option) => option.value === priority)?.label || "Normal"}`}
    >
      {{
        [TaskPriorities.Normal]: <EqualIcon className="size-2" />,
        [TaskPriorities.High]: <ChevronsUpIcon className="size-2" />,
      }[priority] || null}
      {taskPriorityOptions.find((option) => option.value === priority)?.label || "Normal"}
    </Badge>
  );
}
