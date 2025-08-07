import { Badge } from "@/components/ui/badge";
import { TaskPriorities } from "@/lib/enum-values";
import { taskPrioritiesOptions } from "@/lib/input-fields-options";
import { TaskPriority } from "@/types/tasks";

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge
      variant={
        priority === TaskPriorities.Normal
          ? "secondary"
          : priority === TaskPriorities.High
            ? "destructive"
            : "default"
      }
      className="pointer-events-none h-5 rounded-sm px-1.5 text-[11px] capitalize"
    >
      {taskPrioritiesOptions.find((option) => option.value === priority)?.label || "Normal"}
    </Badge>
  );
}
