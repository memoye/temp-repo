"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  EllipsisIcon,
  ScaleIcon,
  ArrowRightIcon,
  HistoryIcon,
  UserRoundPen,
  UserCircleIcon,
  MessageSquareTextIcon,
  BellIcon,
  SortDescIcon,
  PlusIcon,
  Settings2Icon,
  XIcon,
  CheckIcon,
  BellOffIcon,
  MailIcon,
  BellDotIcon,
  Loader2Icon,
  ChevronDownIcon,
  PencilIcon,
} from "lucide-react";
import {
  TaskComment as ITaskComment,
  TaskValues,
  Task,
} from "@/types/tasks";
import { TaskPriorityBadge } from "./task-priority-badge";
import { TaskStatusBadge } from "./task-status-badge";
import { useQuery } from "@tanstack/react-query";
import { Tasks } from "@/services/tasks-manager";
import { TaskDetailsSkeleton } from "./task-details-skeleton";
import { RenderHTML } from "@/components/ui/render-html";
import Link from "next/link";
import { format, } from "date-fns";
import { useSession } from "next-auth/react";
import { cn, getInitials } from "@/lib/utils";
import { createContext, useContext, useState } from "react";
import { CustomTabs } from "@/app/_components/custom-tabs";
import { useQueryState } from "nuqs";
import { TaskCommentForm } from "./task-comment-form";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { TaskReminderFields } from "./task-reminder-fields";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { reminderSchema } from "@/schemas/tasks-schema";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { ApiError } from "@/lib/api";
import { notFound } from "next/navigation";
import {
  taskPriorityOptions,
  taskReminderTypeOptions,
  taskStatusOptions,
  timeUnitOptions,
} from "@/lib/input-fields-options";
import { TaskReminderTypes, TimeUnits } from "@/lib/enum-values";
import { ApiResponse } from "@/types/common";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RegularEditor } from "@/components/editor/regular/regular-editor";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogTrigger,
// } from "@/components/ui/alert-dialog";

interface TaskDetailsProps {
  task: Partial<Task>;
  intercepted?: boolean;
  className?: string;
  editing?: boolean;
  onEditSuccess?: () => void;
}

const taskTabs = [
  {
    icon: MessageSquareTextIcon,
    name: "Comments",
    id: "comments",
  },
  {
    icon: BellIcon,
    name: "Reminders",
    id: "reminders",
  },
];

const TaskDetailsContext = createContext<{
  intercepted?: boolean;
  task: Task;
  isLoading?: boolean;
  isFetching?: boolean;
  isUpdating?: boolean;
  updateTask: (
    values: Task,
    options?: {
      onSuccess?: (
        data: ApiResponse<boolean>,
        variables: TaskValues,
        context: { previousTask?: ApiResponse<Task> },
      ) => void;
      onError?: (error: ApiError) => void;
    },
  ) => void;
} | null>(null);

function useTaskDetailsContext() {
  const context = useContext(TaskDetailsContext);
  if (context === null) {
    throw new Error("useTaskDetailsContext must be used within a TaskDetailsProvider");
  }
  return context;
}

export function TaskDetails({
  task: _task,
  intercepted,
  editing,
  onEditSuccess,
  className,
}: TaskDetailsProps) {
  const [tabChangeTriggered, setTabChangeTriggered] = useState(false);
  const [activeTab, setActiveState] = useQueryState("tTab", {
    defaultValue: "comments",
  });
  const { data } = useSession();
  const userId = data?.user.id;

  const queryKey = ["cases", "tasks", Number(_task.id), "details"];

  const {
    data: task,
    isLoading,
    isFetching,
    error,
  } = useQuery({
    queryKey,
    queryFn: () => Tasks.getById(_task.id!, _task.caseId),
    select: (data) => data.payload,
    enabled: !!_task.id,
    staleTime: 1000 * 20,
    // refetchInterval: 100,
  });

  const { editTask, updateStatus } = useTaskMutations(Number(_task.id), {
    CaseNumber: _task.caseId,
  });

  function handleTaskEdit(
    values: Omit<TaskValues, "caseNumber"> & Pick<Task, "id">,
    options?: {
      onSuccess?: (
        data: ApiResponse<boolean>,
        variables: TaskValues,
        context: { previousTask?: ApiResponse<Task> },
      ) => void;
      onError?: (error: ApiError) => void;
    },
  ) {
    editTask.mutate(values, {
      onSuccess: (data, variables, context) => {
        options?.onSuccess?.(data, variables, context);
      },
      onError: (error) => {
        options?.onError?.(error as ApiError);
      },
    });
  }

  if (isLoading && !_task.title) {
    return <TaskDetailsSkeleton />;
  }

  if (!task && (error as ApiError).status === 404) return notFound();

  if (!task)
    return (
      <div className="min-h-40 rounded-lg border border-muted-foreground bg-muted p-4 text-muted-foreground">
        Something went wrong. Please refresh this page
      </div>
    );

  const isOwner =
    userId === String(task.assignedTo.id) || userId === task.assignedTo.contactId;
  const ownerComp = (
    <span className="-mt-0.5 inline-block rounded-sm bg-secondary px-1.5 py-px text-[10px] font-medium text-primary">
      You
    </span>
  );

  return (
    <TaskDetailsContext.Provider
      value={{
        intercepted,
        task,
        isLoading,
        isFetching,
        updateTask: handleTaskEdit,
        isUpdating: editTask.isPending,
      }}
    >
      <div className={cn("@container/task pt-4", className)}>
        <div className="space-y-4">
          <div className="rounded-lg bg-background p-4">
            {/* Header */}
            <div>
              <div className="mb-2 flex items-start justify-between">
                <TaskTitleField />
                {/* <Button variant="ghost" size="icon"> <EllipsisIcon className="size-5" /> </Button> */}
              </div>

              <div className="mb-4 grid gap-2 divide-muted text-sm @xl/task:grid-cols-2 @xl/task:gap-6 @xl/task:divide-x">
                <p className="flex items-center gap-1 text-sm">
                  {intercepted ? (
                    <a
                      href={`/cases/${_task?.caseId}`}
                      className="group/case flex items-center gap-2 font-medium text-primary hover:underline"
                    >
                      <ScaleIcon className="size-4 text-muted-foreground" /> Related Case
                    </a>
                  ) : (
                    <Link
                      href={`/cases/${_task?.caseId}`}
                      className="group/case flex items-center gap-2 font-medium text-primary hover:underline"
                    >
                      <ScaleIcon className="size-4 text-muted-foreground" /> Related Case
                    </Link>
                  )}
                  <ArrowRightIcon className="mt-1 size-3 text-primary" />
                </p>
              </div>

              {/* History */}
              <div className="mb-4 grid gap-2 divide-muted text-xs @xl/task:grid-cols-2 @xl/task:gap-6 @xl/task:divide-x @xl/task:text-sm">
                <p className="flex items-center gap-2">
                  <UserRoundPen className="size-3 text-muted-foreground" /> Created by{" "}
                  <span className="font-medium">
                    {task.createdBy} {isOwner && ownerComp}
                  </span>{" "}
                  {(task as any).createdAt ? (
                    <span>
                      on <span className="font-medium">{(task as any).createdAt}</span>
                    </span>
                  ) : null}
                </p>

                <p className="flex items-center gap-2">
                  <HistoryIcon className="size-3 text-muted-foreground" /> Updated by{" "}
                  <span className="font-medium">{task.updatedBy}</span>{" "}
                  {(task as any).updatedAt ? (
                    <span>
                      on{" "}
                      <span className="font-medium">
                        {format((task as any).updatedAt, "PPp")}
                      </span>
                    </span>
                  ) : null}
                </p>
              </div>
            </div>

            {/* Description */}
            {/* <Form> */}

            {/* <form className="mb-4"> */}
            <TaskDescriptionField />
            {/* // } */}
            {/* </form> */}
            {/* </Form> */}

            {/* Badges */}
            <div className="mb-4 grid gap-2 divide-muted text-xs @xl/task:grid-cols-2 @xl/task:gap-6 @xl/task:divide-x @xl/task:text-sm">
              <div>
                <h3 className="mb-1 text-sm font-semibold">Priority</h3>
                {
                  // editing ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="outline">
                        <TaskPriorityBadge
                          priority={task.priority}
                          className="px-0 text-sm [&>svg]:size-4!"
                        />{" "}
                        <ChevronDownIcon className="ml-1 size-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {taskPriorityOptions.map((option) => {
                        return (
                          <DropdownMenuItem
                            onClick={() => {
                              if (option.value !== task.priority)
                                handleTaskEdit({
                                  ...task,
                                  priority: option.value,
                                });
                            }}
                          >
                            <TaskPriorityBadge
                              priority={option.value}
                              className="px-0 text-sm [&>svg]:size-4!"
                            />
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  // )
                  // : (
                  //   <TaskPriorityBadge
                  //     priority={task.priority}
                  //     className="px-0 text-sm [&>svg]:size-4!"
                  //   />
                  // )
                }
              </div>

              <div>
                <h3 className="mb-1 text-sm font-semibold">Status</h3>
                {/* TODO: Allow/Disallow status update based on user access */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" type="button" className="bg-transparent! px-0!">
                      <TaskStatusBadge status={task.status} />{" "}
                      <PencilIcon className="size-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {taskStatusOptions.map((option) => {
                      return (
                        <DropdownMenuItem
                          onClick={() => {
                            if (option.value !== task.status)
                              updateStatus.mutate({ id: task.id, status: option.value });
                          }}
                        >
                          <TaskStatusBadge status={option.value} />
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
          <Separator className="mt-8 mb-4" />

          {/* People */}
          <div className="mb-4 grid gap-2 divide-muted rounded-lg bg-background p-4 text-xs @xl/task:grid-cols-2 @xl/task:gap-6 @xl/task:divide-x @xl/task:text-sm">
            <div>
              <h3 className="mb-1 text-xs font-light">ASSIGNED TO</h3>
              <div className="flex items-center gap-1">
                <Avatar className="size-6">
                  <AvatarImage />
                  <AvatarFallback>
                    <UserCircleIcon className="size-5 text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
                <p>{task.assignedTo.name}</p>
              </div>
            </div>

            {/* TODO: Add task followers */}
          </div>

          {/* Tabs */}
          <div className="mb-4 text-xs">
            <CustomTabs
              currentTab={activeTab || "comments"}
              onTabChange={(val) => {
                setTabChangeTriggered(true);
                setActiveState(val);
              }}
              enableScrollIntoView={tabChangeTriggered}
              tabItems={taskTabs}
              className={intercepted ? "top-18! scroll-mt-21 bg-background" : ""}
              tabItemClassName={cn("bg-transparent!")}
            />

            {/* Sections/Tab Content */}
            <div className={cn("mt-4 rounded-lg bg-background")}>
              {activeTab === "comments" && (
                <TaskComments task={task} className={!intercepted ? "p-4" : ""} />
              )}
              {activeTab === "reminders" && (
                <TaskReminders
                  reminders={task.reminders}
                  className={!intercepted ? "p-4" : ""}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </TaskDetailsContext.Provider>
  );
}

function TaskTitleField() {
  const [editing, setEditing] = useState(false);
  const { task, isUpdating, updateTask } = useTaskDetailsContext();
  const form = useForm({
    resolver: zodResolver(
      z.object({
        title: z.string().min(1, { message: "Task title is required" }).optional(),
      }) as any,
    ),
    values: {
      title: task.title,
    },
  });

  function handleEdit() {
    setEditing(true);
  }

  function handleCancel() {
    form.resetField("title");
    setEditing(false);
  }

  function handleSubmit(values: { title: string }) {
    updateTask(
      { ...task, title: values.title },
      {
        onSuccess: () => {
          showSuccessToast("Task title updated!", { closeButton: true });
          setEditing(false);
          form.reset();
        },
        onError: (error) => {
          form.setError("title", { message: error.message });
          handleEdit();
        },
      },
    );

    setEditing(false);
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className={cn("mb-4", isUpdating && "opacity-70")}
        >
          <div className="flex text-2xl font-bold">
            {editing ? (
              <div className="flex items-start">
                <FormField
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <textarea
                          className="field-sizing-content min-w-50 resize-none border border-input bg-muted p-0.5 text-2xl font-bold"
                          value={field.value}
                          onChange={field.onChange}
                          autoFocus
                          // type="text"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : (
              <h2 className="text-2xl font-bold" onClick={handleEdit}>
                {task.title}
              </h2>
            )}
            {editing ? (
              <div className="ml-2 inline-flex items-center gap-2">
                <Button
                  onClick={handleCancel}
                  type="button"
                  variant={"outline"}
                  size={"icon-sm"}
                >
                  <XIcon className="size-3" /> <span className="sr-only">Cancel</span>
                </Button>

                <Button size={"icon-sm"}>
                  <CheckIcon className="size-3" /> <span className="sr-only">Save</span>
                </Button>
              </div>
            ) : (
              <Button
                onClick={handleEdit}
                type="button"
                variant={"ghost"}
                size={"icon-sm"}
                className="ml-2"
              >
                <PencilIcon className="size-3" /> <span className="sr-only">Edit</span>
              </Button>
            )}
          </div>
        </form>
      </Form>
    </>
  );
}

function TaskDescriptionField() {
  const [editing, setEditing] = useState(false);
  const { task, isUpdating, updateTask } = useTaskDetailsContext();
  const form = useForm({
    resolver: zodResolver(
      z.object({
        description: z.string().optional(),
      }) as any,
    ),
    values: {
      description: task.description,
    },
  });

  function handleEdit() {
    setEditing(true);
  }

  function handleCancel() {
    form.resetField("description");
    setEditing(false);
  }

  function handleSubmit(values: { description: string }) {
    updateTask(
      { ...task, description: values.description },
      {
        onSuccess: () => {
          showSuccessToast("Task description updated!", { closeButton: true });
          setEditing(false);
          form.reset();
        },
        onError: (error) => {
          form.setError("description", { message: error.message });
          handleEdit();
        },
      },
    );

    setEditing(false);
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className={cn("mb-4", isUpdating && "opacity-70")}
        >
          <h3 className="mb-2 text-sm font-semibold">
            Description{" "}
            {editing ? (
              <div className="ml-2 inline-flex items-center gap-2">
                <Button
                  onClick={handleCancel}
                  type="button"
                  variant={"outline"}
                  size={"icon-sm"}
                >
                  <XIcon className="size-3" /> <span className="sr-only">Cancel</span>
                </Button>

                <Button size={"icon-sm"}>
                  <CheckIcon className="size-3" /> <span className="sr-only">Save</span>
                </Button>
              </div>
            ) : (
              <Button
                onClick={handleEdit}
                type="button"
                variant={"ghost"}
                size={"icon-sm"}
                className="ml-2"
              >
                <PencilIcon className="size-3" /> <span className="sr-only">Edit</span>
              </Button>
            )}
          </h3>
          <div className="relative">
            {editing ? (
              <div className="">
                <FormField
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RegularEditor
                          className="min-h-16"
                          initialHtml={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="mt-4 flex items-center justify-end gap-2">
                  {!isUpdating && (
                    <>
                      {
                        // form.formState.isDirty ? (
                        //   <AlertDialog>
                        //     <AlertDialogTrigger asChild>
                        //       <Button className="w-24" variant="outline" type="button">
                        //         Discard
                        //       </Button>
                        //     </AlertDialogTrigger>
                        //     <AlertDialogContent>
                        //       <AlertDialogHeader>
                        //         <AlertDialogTitle>Discard?</AlertDialogTitle>
                        //         <AlertDialogDescription>
                        //           Are you sure you want to discard your changes?
                        //         </AlertDialogDescription>
                        //       </AlertDialogHeader>
                        //       <AlertDialogFooter>
                        //         <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
                        //         <AlertDialogAction type="button" onClick={handleCancel}>
                        //           Continue
                        //         </AlertDialogAction>
                        //       </AlertDialogFooter>
                        //     </AlertDialogContent>
                        //   </AlertDialog>
                        // ) : (
                        <Button
                          className="w-24"
                          type="button"
                          variant="outline"
                          onClick={handleCancel}
                        >
                          Cancel
                        </Button>
                        // )
                      }
                    </>
                  )}

                  {form.formState.isDirty && (
                    <Button className="w-24">{isUpdating ? "Saving..." : "Save"}</Button>
                  )}
                </div>
              </div>
            ) : (
              <RenderHTML
                html={task.description || "--"}
                className="min-h-16 rounded-lg border p-4"
                onClick={handleEdit}
              />
            )}
          </div>
        </form>
      </Form>
    </>
  );
}

function TaskComments({ className }: { task: Task; className?: string }) {
  const { task } = useTaskDetailsContext();

  const { data: authData } = useSession();
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  function handleSort() {
    setSort((prev) => (prev === "newest" ? "oldest" : "newest"));
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-4">
        <h3 className="z-20 mb-4 bg-background py-2 text-base font-semibold">
          {task.comments.length ?? 0} Comment{task.comments.length === 1 ? "" : "s"}
        </h3>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="mt-1 capitalize"
          onClick={handleSort}
          disabled={task.comments.length < 2}
        >
          <SortDescIcon /> {sort}
        </Button>
      </div>
      <div className="h-full max-w-2xl space-y-2">
        <div>
          {task.comments.length > 0 ? (
            <div className="flex flex-col space-y-3 divide-y">
              {task.comments
                // Get indices for sorting
                .map((c, idx) => ({ ...c, idx }))
                .sort((a, b) => (sort === "newest" ? b.idx - a.idx : a.idx - b.idx))
                // exclude sort keys
                .map(({ idx: _, ...comment }, index, arr) => (
                  <TaskComment comment={comment} key={index} />
                ))}
            </div>
          ) : (
            <div className="grid min-h-20 items-center justify-center rounded-lg border border-dashed border-border from-foreground p-4 text-center text-sm text-muted-foreground">
              <p className="flex flex-col items-center gap-2">
                No comments yet. Be the first to comment!
              </p>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 z-50 flex items-start gap-2 bg-gradient-to-t from-background from-90% via-background/80 via-95% to-transparent py-4">
          <Avatar className="size-6">
            <AvatarImage />
            <AvatarFallback className="text-[10px] font-medium">
              {getInitials(authData?.user.name || "") || (
                <UserCircleIcon className="size-5 text-muted-foreground" />
              )}
            </AvatarFallback>
          </Avatar>

          <TaskCommentForm className="flex-1" taskId={task.id} />
        </div>
      </div>
    </div>
  );
}

export function TaskComment({ comment }: { comment: ITaskComment }) {
  const { intercepted } = useTaskDetailsContext();
  const { data } = useSession();
  const userName = data?.user?.name;

  // TODO: Ask backend to send user object instead so we can compare with IDs
  const isOwner =
    userName?.trim().toLocaleLowerCase() === String(comment.createdBy).trim().toLowerCase();

  return (
    <div className="space-y-1 pb-3">
      <div className="flex items-start gap-2">
        <Avatar className={cn("sticky mt-1 size-6", intercepted ? "top-35" : "top-30")}>
          <AvatarImage />
          <AvatarFallback className="text-[10px] font-medium">
            {getInitials(comment.createdBy).trim() || (
              <UserCircleIcon className="size-5 text-muted-foreground" />
            )}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 rounded-md border px-4 py-2">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-2 text-sm font-semibold">
              {isOwner ? "You" : comment.createdBy}
            </h4>

            <Button
              variant={"ghost"}
              type="button"
              size="icon-sm"
              className="mt-0.5 rounded-sm"
            >
              <EllipsisIcon />
            </Button>
          </div>

          <RenderHTML html={comment.comment} className="py-1" />

          {/* <div className="flex items-center justify-between gap-2"> */}
          {/* <div className="flex items-center gap-2">
          <Popover //</div>open={emojiOpen} onOpenChange={setEmojiOpen}
          >
            <PopoverTrigger disabled asChild>
              <Button size="icon-sm" variant="ghost" type="button">
                <SmilePlusIcon />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-fit p-0">
              <EmojiPicker
                className="h-50"
                // onEmojiSelect={({ emoji, label }) => toast(`${emoji} ${label}`)}
              >
                <EmojiPickerSearch />
                <EmojiPickerContent />
                <EmojiPickerFooter />
              </EmojiPicker>
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            className="h-5 rounded-sm px-1.5 py-0"
            type="button"
            size="sm"
          >
            Reply
          </Button>
        </div> */}

          {/* TODO: Write component to display time ago */}
          {/* <p></p> */}
          {/* </div> */}
        </div>
      </div>
    </div>
  );
}

export function TaskReminders({
  reminders,
  className,
}: {
  reminders: Task["reminders"];
  className?: string;
}) {
  const { task, updateTask, isUpdating } = useTaskDetailsContext();
  const [editReminders, setEditReminders] = useState(false);

  const form = useForm<Pick<Task, "reminders">>({
    resolver: zodResolver(
      z.object({
        reminders: z.array(reminderSchema.optional()).optional(),
      }) as any,
    ),
    values: {
      reminders: task.reminders,
    },
  });

  function handleSubmit(values: Pick<Task, "reminders">) {
    updateTask(
      { ...task, reminders: values.reminders },
      {
        onSuccess: () => {
          showSuccessToast("Task reminders updated!", { closeButton: true });
          setEditReminders(false);
        },
        onError: (error) => {
          showErrorToast(error.message, { closeButton: true });
        },
      },
    );
  }

  const { fields, append } = useFieldArray({
    control: form.control,
    name: "reminders",
  });

  function handleShowForm() {
    if (fields.length === 0)
      append({
        id: fields.length + 1,
        duration: 1,
        timeUnit: TimeUnits.Hours,
        reminderType: TaskReminderTypes.Email,
      });
    setEditReminders(true);
  }

  const handleCancel = () => {
    // Reset to initial values
    form.resetField("reminders");
    setEditReminders(false);
  };

  return (
    <div className={cn("max-w-2xl", className)}>
      {form.formState.isDirty && "dirty"}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellIcon className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Task Reminders</h3>
            </div>

            {editReminders ? (
              <div className="flex items-center gap-2">
                <Button
                  size="icon-sm"
                  type="button"
                  variant="outline"
                  disabled={isUpdating}
                  onClick={handleCancel}
                >
                  <XIcon /> <span className="sr-only">Cancel</span>
                </Button>

                {form.formState.isDirty && (
                  <Button size="icon-sm" disabled={isUpdating} type="submit">
                    {isUpdating ? (
                      <>
                        <Loader2Icon className="animate-spin" />{" "}
                        <span className="sr-only">Updating</span>
                      </>
                    ) : (
                      <>
                        <CheckIcon /> <span className="sr-only">Save</span>
                      </>
                    )}
                  </Button>
                )}
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleShowForm}
                className="flex items-center gap-2"
              >
                <Settings2Icon className="size-4" />
                Configure
              </Button>
            )}
          </div>

          {editReminders ? (
            <div>
              <TaskReminderFields name="reminders" />
              {
                <div className="flex items-center justify-end gap-4 pt-4">
                  {!isUpdating && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex items-center gap-2"
                    >
                      <XIcon className="size-4" />
                      Cancel
                    </Button>
                  )}

                  {(form.formState.isDirty || isUpdating) && (
                    <Button className="flex items-center gap-2" disabled={isUpdating}>
                      {isUpdating ? (
                        <Loader2Icon className="animate-spin" />
                      ) : (
                        <CheckIcon className="size-4" />
                      )}
                      {isUpdating ? "Saving..." : "Save"}
                    </Button>
                  )}
                </div>
              }
            </div>
          ) : reminders.length < 1 ? (
            <div className="rounded-lg border-2 border-dashed border-border py-8 text-center">
              <BellOffIcon className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-4 text-muted-foreground">No reminders set for this task</p>
              <Button
                type="button"
                variant="outline"
                onClick={handleShowForm}
                className="mx-auto flex items-center gap-2"
              >
                <PlusIcon className="h-4 w-4" />
                Configure Reminder
              </Button>
            </div>
          ) : (
            <ul className={cn("min-h-50 space-y-2", isUpdating && "opacity-60")}>
              {reminders.map((reminder) => {
                const timeUnit = timeUnitOptions.find(
                  (t) => t.value == reminder.timeUnit,
                )?.label;
                const reminderType = taskReminderTypeOptions.find(
                  (t) => t.value === reminder.reminderType,
                )?.label;
                return (
                  <>
                    <li
                      key={reminder.id}
                      className="flex items-start gap-2 rounded-md border p-2"
                    >
                      {{
                        [TaskReminderTypes.Email]: <MailIcon className="size-4" />,
                        [TaskReminderTypes.Push]: <BellDotIcon className="size-4" />,
                      }[reminder.reminderType] || ""}

                      <div className="">
                        <span className="font-semibold">{reminderType}</span>{" "}
                        {reminder.duration}{" "}
                        <span>
                          {reminder.duration === 1 ? timeUnit?.slice(0, -1) : timeUnit}
                        </span>{" "}
                        before deadline
                      </div>
                    </li>
                  </>
                );
              })}
            </ul>
          )}
        </form>
      </Form>
    </div>
  );
}
