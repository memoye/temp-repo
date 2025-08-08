"use client";

import * as React from "react";
import { cn, groupTasksByStatus, TaskColumnId } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import * as Kanban from "@/components/ui/kanban";
import { TaskItem, TaskStatus } from "@/types/tasks";
import { TaskPriorityBadge } from "./task-priority-badge";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { UniqueIdentifier } from "@dnd-kit/core";
import { TaskStatuses } from "@/lib/enum-values";
import {
  AlertCircleIcon,
  CheckCheckIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  ListIcon,
  Trash2Icon,
} from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useSession } from "next-auth/react";
import { TaskDeadline } from "./task-deadline";
import { Popover, PopoverContent, PopoverItem, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { taskStatusOptions } from "@/lib/input-fields-options";
import { Dot } from "@/components/ui/dot";

const STATUS_ICONS = {
  [TaskStatuses.Todo]: ListIcon,
  [TaskStatuses.NotStarted]: AlertCircleIcon,
  [TaskStatuses.InProgress]: ClockIcon,
  [TaskStatuses.Completed]: CheckCheckIcon,
};

const STATUS_COLORS = {
  [TaskStatuses.Todo]: "var(--color-muted-foreground)",
  [TaskStatuses.NotStarted]: "var(--color-destructive)",
  [TaskStatuses.InProgress]: "var(--color-warning)",
  [TaskStatuses.Completed]: "var(--color-success)",
};

const COLUMNS_CONFIG = {
  [TaskStatuses.Todo]: {
    label: "Todo",
    icon: (
      <ListIcon className="box-content size-4 rounded-md bg-muted p-2 text-muted-foreground" />
    ),
  },
  [TaskStatuses.NotStarted]: {
    label: "Not Started",
    icon: (
      <AlertCircleIcon className="box-content size-4 rounded-md bg-destructive/10 p-2 text-destructive" />
    ),
  },
  [TaskStatuses.InProgress]: {
    label: "In Progress",
    icon: (
      <ClockIcon className="box-content size-4 rounded-md bg-warning/10 p-2 text-warning" />
    ),
  },
  [TaskStatuses.Completed]: {
    label: "Completed",
    icon: (
      <CheckCheckIcon className="box-content size-4 rounded-md bg-success/10 p-2 text-success" />
    ),
  },
};

const TaskBoardContext = React.createContext<{
  columns: Record<TaskColumnId, TaskItem[]>;
  setColumns: React.Dispatch<React.SetStateAction<Record<TaskColumnId, TaskItem[]>>>;
  handleStatusUpdate: (args: Record<"id" | "newColumnId", UniqueIdentifier | null>) => void;
} | null>(null);

function useTaskBoardContext() {
  const context = React.useContext(TaskBoardContext);
  if (!context) {
    throw new Error("useTaskBoardContext must be used within a TaskBoardProvider");
  }
  return context;
}

export function TasksBoard({
  tasks,
  queryKey,
}: {
  tasks: TaskItem[];
  queryKey?: Array<unknown>;
}) {
  const initColumns = groupTasksByStatus(tasks);
  const [columns, setColumns] = React.useState<Record<TaskColumnId, TaskItem[]>>(initColumns);

  const { updateStatus } = useTaskMutations(queryKey);
  // set default status for tasks outside the board
  React.useEffect(() => {
    tasks.forEach((task) => {
      if (![1, 2, 3, 4].includes(task.status)) {
        updateStatus.mutate({ id: task.id, status: 1 as TaskStatus });
      }
    });
  }, []);

  function handleStatusUpdate({
    id,
    newColumnId,
  }: Record<"id" | "newColumnId", UniqueIdentifier | null>) {
    const currentTask = tasks.find((task) => task.id === id);

    const newStatus = Number((newColumnId as TaskColumnId).split("__")[1]) as TaskStatus;

    if (currentTask?.status === newStatus) return;

    updateStatus.mutate(
      { id: id as TaskItem["id"], status: newStatus },
      { onError: () => setColumns(initColumns) },
    );
  }

  return (
    <TaskBoardContext.Provider value={{ columns, setColumns, handleStatusUpdate }}>
      <Kanban.Root
        value={columns}
        onValueChange={(val) =>
          setColumns(() => {
            const _tasks = Object.entries(val)
              .map(([colId, tasks]) =>
                tasks.map((task) => {
                  return {
                    ...task,
                    status: Number(colId.split("__")[1]) as TaskStatus,
                  };
                }),
              )
              .flat();
            return groupTasksByStatus(_tasks);
          })
        }
        getItemValue={(item) => item.id}
        handleDragEnd={handleStatusUpdate}
      >
        <ScrollArea className="w-full">
          <Kanban.Board className="mb-0 flex h-[calc(100vh-16rem)] min-h-90 w-max items-start pb-4">
            {Object.entries(columns).map(([columnValue, tasks]) => {
              // const value = Number() as TaskStatus;

              return (
                <TaskColumn
                  key={columnValue}
                  value={columnValue}
                  tasks={tasks}
                  className="min-w-60 @2xl/page:min-w-[300px]"
                />
              );
            })}
          </Kanban.Board>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <Kanban.Overlay>
          {({ value, variant }) => {
            if (variant === "column") {
              const tasks = columns[value as TaskColumnId] ?? [];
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
    </TaskBoardContext.Provider>
  );
}

interface TaskCardProps extends Omit<React.ComponentProps<typeof Kanban.Item>, "value"> {
  task: TaskItem;
}

function TaskCard({ task, ...props }: TaskCardProps) {
  const router = useRouter();
  const { data } = useSession();
  const userId = data?.user.id;
  const isOwner =
    userId === String(task.assignedTo.id) || userId === task.assignedTo.contactId;

  const { setColumns, handleStatusUpdate } = useTaskBoardContext();
  const [openStatusUpdate, setOpenStatusUpdate] = React.useState(false);

  // const StatusIcon = STATUS_ICONS[task.status];

  return (
    <div className="relative">
      {/**
       *  Card Actions.
       *
       *  This workaround is because if it renders inside of Kanban.Item,
       *  its mouse events won't work. Something to do with dnd hijacking the mouse events.
       *
       *                                                                      - Memoye
       * */}
      <div className="absolute top-2.5 right-1.5 flex items-center gap-0">
        <Popover open={openStatusUpdate} onOpenChange={setOpenStatusUpdate}>
          <PopoverTrigger asChild title="Update status" className="p-0!">
            <Button type="button" className="rounded-sm" size={"icon-sm"} variant="ghost">
              <ChevronDownIcon
                className={cn(
                  "size-3 transition-[background-color,rotate]",
                  openStatusUpdate && "rotate-90",
                )}
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="z-50 w-34 overflow-hidden rounded-md border bg-card p-0"
            align="start"
            side="left"
            sideOffset={-4}
          >
            <div className="bg-muted px-3 py-2 text-[10px] font-semibold">UPDATE STATUS</div>
            {taskStatusOptions.map(({ value, label }) => (
              <PopoverItem
                key={value}
                className="flex items-center justify-between"
                onClick={() => {
                  if (task.status === value) {
                    setOpenStatusUpdate(false);
                    return;
                  }

                  setColumns((prev) => {
                    return {
                      ...prev,
                      [`COL__${value}`]: [
                        ...(prev[`COL__${value}`] ?? []),
                        { ...task, status: value },
                      ],
                      [`COL__${task.status}`]: prev[`COL__${task.status}`].filter(
                        (t) => t.id !== task.id,
                      ),
                    };
                  });

                  handleStatusUpdate({ id: task.id, newColumnId: `COL__${value}` });
                }}
              >
                <span className="flex items-center gap-2">
                  <Dot
                    className="size-1"
                    style={{
                      color: STATUS_COLORS[value],
                    }}
                  />{" "}
                  {label}
                </span>
                {task.status === value && (
                  <CheckIcon className="size-2.5 text-muted-foreground" />
                )}
              </PopoverItem>
            ))}
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild className="p-0">
            <Button type="button" className="rounded-sm" size={"icon-sm"} variant="ghost">
              <EllipsisVerticalIcon className="size-3" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-30 p-1" align="end">
            <PopoverItem
              onClick={() => router.push(`/tasks/${task.caseId}/${task.id}`)}
              onMouseOver={() => router.prefetch(`/tasks/${task.caseId}/${task.id}`)}
              icon={<EyeIcon className="size-3" />}
              asChild
            >
              Open
            </PopoverItem>

            <PopoverItem variant="destructive" icon={<Trash2Icon className="size-3" />}>
              Delete
            </PopoverItem>
          </PopoverContent>
        </Popover>
      </div>

      {/* Card */}
      <Kanban.Item
        key={task.id}
        value={task.id}
        asChild
        {...props}
        className="rounded-md border bg-card p-3 shadow-xs"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p
              className="line-clamp-2 w-45 text-sm font-medium"
              title={task.title.length > 10 ? task.title : undefined}
            >
              {task.title} Lorem ipsum dolor sit amet consectetur adipisicing elit. Accusamus,
              dolorem? Corporis voluptate porro quia temporibus id adipisci voluptates
              cupiditate ut!
            </p>

            <div className="size-4" aria-hidden />
          </div>

          <div className="flex flex-col items-start justify-between gap-2 text-xs text-muted-foreground">
            <div className="grid w-full grid-cols-2">
              <div className="flex flex-col items-start">
                <div className="text-[8px]">ASSIGNED TO:</div>
                <div className="flex items-center gap-0.5 text-foreground">
                  {task.assignedTo.name}
                  {isOwner ? (
                    <span className="rounded-md bg-secondary px-1 py-px text-[8px] font-medium text-primary">
                      You
                    </span>
                  ) : (
                    ""
                  )}
                </div>
              </div>

              {task.assignedTo ? (
                <div className="flex flex-col items-end text-end">
                  <div className="text-[8px]">CREATED BY:</div>
                  <div className="flex items-center gap-2 text-foreground">
                    {task.createdBy}
                  </div>
                </div>
              ) : (
                <div className="rounded-xs bg-muted px-1.5 py-1 text-[8px] font-medium text-muted-foreground">
                  UNASSIGNED
                  <div className="h-2.5" aria-hidden />
                </div>
              )}
            </div>

            <div className="flex w-full items-center justify-between gap-2">
              {task.status === TaskStatuses.Completed ? (
                <span className="flex items-center gap-0.5 text-[8px] font-medium uppercase">
                  <CheckIcon className="size-2.5 text-success" /> Done
                </span>
              ) : task.dueDate ? (
                <TaskDeadline dueDate={task.dueDate} />
              ) : (
                "--"
              )}

              <TaskPriorityBadge priority={task.priority} />
            </div>
          </div>
        </div>
      </Kanban.Item>
    </div>
  );
}

interface TaskColumnProps
  extends Omit<React.ComponentProps<typeof Kanban.Column>, "children"> {
  tasks: TaskItem[];
}

function TaskColumn({ value, tasks, ...props }: TaskColumnProps) {
  const colId = Number((value as TaskColumnId).split("__")[1]) as TaskStatus;
  const column = COLUMNS_CONFIG[colId] ?? {};

  return (
    <Kanban.Column
      value={value}
      {...props}
      className={cn("overflow-y-auto p-0", props.className)}
    >
      <div className="sticky top-0 z-20 flex items-center justify-between rounded-t-lg border-b bg-background px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium uppercase">{column.label}</span>
          <Badge variant="ghost" className="pointer-events-none font-semibold">
            {tasks.length}
          </Badge>
        </div>

        {column.icon}
      </div>

      <div className="flex flex-col gap-2 px-4.5 pb-4.5">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} asHandle />
        ))}
      </div>
    </Kanban.Column>
  );
}
