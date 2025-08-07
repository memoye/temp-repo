"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import * as Kanban from "@/components/ui/kanban";
import { cn, groupTasksByStatus } from "@/lib/utils";
import { Task } from "@/types/tasks";
import { GripVertical } from "lucide-react";
import * as React from "react";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskStatuses } from "@/lib/enum-values";

const COLUMN_TITLES: Record<string, string> = {
  [TaskStatuses.Todo]: "Todo",
  [TaskStatuses.NotStarted]: "Not Started",
  [TaskStatuses.InProgress]: "In Progress",
  [TaskStatuses.Completed]: "Completed",
};

export function TasksBoard({ tasks }: { tasks: Task[] }) {
  const [columns, setColumns] = React.useState<Record<string, Task[]>>(() =>
    groupTasksByStatus(tasks),
  );

  return (
    <Kanban.Root value={columns} onValueChange={setColumns} getItemValue={(item) => item.id}>
      <Kanban.Board className="flex max-w-full items-start overflow-x-auto">
        {Object.entries(columns).map(([columnValue, tasks]) => (
          <TaskColumn
            key={columnValue}
            value={columnValue}
            tasks={tasks}
            className="min-w-60 @2xl/page:min-w-[300px]"
          />
        ))}
      </Kanban.Board>
      <Kanban.Overlay>
        {({ value, variant }) => {
          if (variant === "column") {
            const tasks = columns[value] ?? [];

            return <TaskColumn value={value} tasks={tasks} />;
          }

          const task = Object.values(columns)
            .flat()
            .find((task) => task.id === value);

          if (!task) return null;

          return <TaskCard task={task} />;
        }}
      </Kanban.Overlay>
    </Kanban.Root>
  );
}

interface TaskCardProps extends Omit<React.ComponentProps<typeof Kanban.Item>, "value"> {
  task: Task;
}

function TaskCard({ task, ...props }: TaskCardProps) {
  return (
    <Kanban.Item
      key={task.id}
      value={task.id}
      asChild
      {...props}
      onDrag={() => console.log("drag")}
    >
      <div className="rounded-md border bg-card p-3 shadow-xs">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="line-clamp-1 text-sm font-medium">{task.title}</span>
            <TaskPriorityBadge priority={task.priority} />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {task.assignedTo && (
              <div className="flex items-center gap-1">
                <div className="size-2 rounded-full bg-primary/20" />
                <span className="line-clamp-1">{task.assignedTo.name || "Unknown"}</span>
              </div>
            )}
            {task.dueDate && <time className="text-[10px] tabular-nums">{task.dueDate}</time>}
          </div>
        </div>
      </div>
    </Kanban.Item>
  );
}

interface TaskColumnProps
  extends Omit<React.ComponentProps<typeof Kanban.Column>, "children"> {
  tasks: Task[];
}

function TaskColumn({ value, tasks, ...props }: TaskColumnProps) {
  return (
    <Kanban.Column value={value} {...props} className={cn("p-0", props.className)}>
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{COLUMN_TITLES[value]}</span>
          <Badge variant="secondary" className="pointer-events-none rounded-sm">
            {tasks.length}
          </Badge>
        </div>
        <Kanban.ColumnHandle asChild>
          <Button variant="ghost" size="icon">
            <GripVertical className="h-4 w-4" />
          </Button>
        </Kanban.ColumnHandle>
      </div>
      <div className="flex flex-col gap-2 px-4.5 pb-4.5">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} asHandle />
        ))}
      </div>
    </Kanban.Column>
  );
}
