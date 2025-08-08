import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function TaskDetailsSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-y-auto p-4 sm:p-6">
      {/* Task Header */}
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-8 w-2/3" />
        <div className="flex items-center space-x-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>

      {/* Key Details */}
      <div className="mb-6 grid gap-4">
        <div className="flex items-center gap-2 text-sm">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-4 w-36" />
        </div>
      </div>

      <Separator className="my-4" />

      {/* Description */}
      <div className="mb-6">
        <Skeleton className="mb-2 h-6 w-1/4" />
        <Skeleton className="mb-1 h-4 w-full" />
        <Skeleton className="mb-1 h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>

      <Separator className="my-4" />

      {/* Reminders Section */}
      <div className="mb-6">
        <TaskRemindersSkeleton />
      </div>

      {/* Comments Section */}
      <div className="mb-6">
        <TaskCommentsSkeleton />
      </div>

      {/* Action Buttons */}
      <div className="mt-auto flex justify-end gap-2 border-t pt-4">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
}

export function TaskCommentsSkeleton({ length = 3 }: { length?: number }) {
  return (
    <div>
      <Skeleton className="mb-2 h-6 w-1/3" />
      <ScrollArea className="h-40 pr-4">
        <div className="space-y-3">
          {Array.from({ length }).map((_, idx) => (
            <div key={idx} className="rounded-md bg-muted p-3 text-sm">
              <Skeleton className="mb-1 h-4 w-1/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
}

export function TaskRemindersSkeleton({ length = 2 }: { length?: number }) {
  return (
    <Collapsible className="w-full">
      <CollapsibleTrigger className="flex w-full items-center justify-between text-left">
        <Skeleton className="h-6 w-1/3" />
        <div>
          <Skeleton className="mr-2 inline-block h-4 w-8" />
          <Skeleton className="inline-block h-4 w-4" />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2">
        <ScrollArea className="h-24 pr-4">
          <div className="space-y-2">
            {Array.from({ length }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm"
              >
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        </ScrollArea>
      </CollapsibleContent>
    </Collapsible>
  );
}
