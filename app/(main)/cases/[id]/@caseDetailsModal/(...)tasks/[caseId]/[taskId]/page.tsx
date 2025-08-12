import { TaskDetails } from "@/app/(main)/tasks/_components/task-details";
import { ReloadButton } from "@/app/_components/reload-button";
import { RouteModal } from "@/app/_components/route-modal";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Case } from "@/types/cases";
import { TaskItem } from "@/types/tasks";
import { Maximize2Icon, XIcon } from "lucide-react";

interface TaskDetailsPageProps {
  params: Promise<{ caseId: Case["id"]; taskId: TaskItem["id"] }>;
}

export default async function TaskDetailsIntercept({ params }: TaskDetailsPageProps) {
  const { caseId, taskId } = await params;

  return (
    <RouteModal className="gap-0!">
      <DialogHeader className="sticky top-0 z-50 flex-row items-start justify-between bg-background pt-6">
        <DialogTitle>Task Details</DialogTitle>
        {/* <div className="space-y-2"> */}
        {/* <DialogDescription></DialogDescription> */}
        {/* </div> */}

        <div>
          <ReloadButton size="icon" variant="ghost">
            <Maximize2Icon />
            <span className="sr-only">Maximize</span>
          </ReloadButton>

          <DialogClose className="p-2">
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </div>
      </DialogHeader>

      <TaskDetails task={{ id: taskId, caseId }} intercepted className="mt-0! pt-0!" />
    </RouteModal>
  );
}
