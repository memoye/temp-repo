"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { CalendarIcon, MessageSquareText, User, ClipboardList, BellRing } from "lucide-react";
import { Textarea } from "@/components/ui/textarea"; // Added Textarea for description if needed, though currently using <p>
// import { TaskRemindersPopover } from "./task-reminders-popover"; // Import the new component
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { TaskComment, TaskPriority, TaskReminder, TaskStatus } from "@/types/tasks";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskStatusBadge } from "./task-status-badge";
import { useQuery } from "@tanstack/react-query";
import { Tasks } from "@/services/tasks-manager";
import {
  TaskCommentsSkeleton,
  TaskDetailsSkeleton,
  TaskRemindersSkeleton,
} from "./task-details-skeleton";

export interface Task {
  comments: TaskComment[];
  createdBy: string;
  updatedBy: string | null;
  reminders: TaskReminder[];
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: TaskStatus;
  caseId: string;
  priority: TaskPriority;
  assignedTo: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    dialCode: string;
    contactId: string;
    relationship: string;
    contactType: number;
  };
}

interface TaskDetailsProps {
  task: Task;
}

export function TaskDetails({ task: _task }: TaskDetailsProps) {
  const { data: task, isLoading } = useQuery({
    queryKey: ["tasks", _task.id, _task.caseId],
    queryFn: () => Tasks.getById(_task.id, _task.caseId),
    select: (data) => data.payload,
  });

  if (isLoading && !_task.title) {
    return <TaskDetailsSkeleton />;
  }

  if (!task) return "no task";

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4 sm:p-6">
      {/* Task Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{task.title}</h2>
        <div className="flex items-center space-x-2">
          <TaskStatusBadge status={task.status} />
          <TaskPriorityBadge priority={task.priority} />
        </div>
      </div>

      {/* Key Details */}
      <div className="mb-6 grid gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-4 w-4" />
          <span>Assigned to: {task.assignedTo.name}</span>
          <Avatar className="h-6 w-6">
            <AvatarImage
              src={`/placeholder.svg?text=${task.assignedTo.name.charAt(0)}`}
              alt={`Avatar of ${task.assignedTo.name}`}
            />
            <AvatarFallback>{task.assignedTo.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarIcon className="h-4 w-4" />
          <span>Due Date: {task.dueDate}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ClipboardList className="h-4 w-4" />
          <span>Case ID: {task.caseId}</span>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Description */}
      <div className="mb-6">
        <h3 className="mb-2 text-lg font-semibold">Description</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{task.description}</p>
      </div>

      <Separator className="my-4" />

      {/* Reminders Section */}
      <div className="mb-6">
        {isLoading ? (
          <TaskRemindersSkeleton />
        ) : (
          <Collapsible className="w-full">
            <CollapsibleTrigger className="flex w-full items-center justify-between text-left">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <BellRing className="h-5 w-5" /> Reminders ({task?.reminders.length})
              </h3>
              <div className="text-muted-foreground">
                {task?.reminders.length > 0 && (
                  <span className="mr-2 text-xs">
                    {task?.reminders.length} reminder{task?.reminders.length !== 1 ? "s" : ""}
                  </span>
                )}
                <ChevronDown className="ui-open:rotate-180 h-4 w-4 transition-transform" />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <ScrollArea className="h-24 pr-4">
                {task.reminders.length > 0 ? (
                  <div className="space-y-2">
                    {task.reminders.map((reminder) => (
                      <div
                        key={reminder.id}
                        className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm"
                      >
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {reminder.duration} {reminder.timeUnit} before due date (
                          {reminder.reminderType})
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No reminders set.</p>
                )}
              </ScrollArea>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>

      {/* Comments Section */}
      <div className="mb-6">
        {isLoading ? (
          <TaskCommentsSkeleton />
        ) : (
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold">
              <MessageSquareText className="h-5 w-5" /> Comments ({task.comments.length})
            </h3>
            <ScrollArea className="h-40 pr-4">
              {task.comments.length > 0 ? (
                <div className="space-y-3">
                  {task.comments.map((comment, index) => (
                    <div key={index} className="rounded-md bg-muted p-3 text-sm">
                      <p className="font-medium">{comment.createdBy}</p>
                      <p className="text-muted-foreground">{comment.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No comments yet.</p>
              )}
            </ScrollArea>
            <div className="mt-4 flex gap-2">
              <Input placeholder="Add a new comment..." className="flex-1" />
              <Button>Add Comment</Button>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-auto flex justify-end gap-2 border-t pt-4">
        {/* TaskRemindersPopover reminders={task.reminders} /> {/* New Reminders Popover */}
        <Button variant="outline">Edit Task</Button>
        <Button variant="destructive">Delete Task</Button>
      </div>
    </div>
  );
}
