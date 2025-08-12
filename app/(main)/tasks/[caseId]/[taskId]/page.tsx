import { PageWrapper } from "@/app/_components/page-wrapper";
import type { Case } from "@/types/cases";
import type { TaskItem } from "@/types/tasks";
import { TaskDetails } from "../../_components/task-details";
import { BackButton } from "@/app/_components/back-button";
import { PageHeader } from "@/app/_components/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Edit2Icon, PlusCircleIcon } from "lucide-react";

interface TaskDetailsPageProps {
  params: Promise<{ caseId: Case["id"]; taskId: TaskItem["id"] }>;
}

export default async function TaskDetailsPage({ params }: TaskDetailsPageProps) {
  const { caseId, taskId } = await params;

  return (
    <PageWrapper className="pt-4">
      <BackButton fallback="/tasks" />
      <PageHeader
        title="Task Details"
        pageActions={
          <div className="flex gap-2">
            <Button variant={"outline"} asChild>
              <Link href={`/tasks/${caseId}/${taskId}/edit`}>
                <Edit2Icon className="size-4" /> Edit
              </Link>
            </Button>

            <Button asChild>
              <Link href={`/tasks/${caseId}/${taskId}/edit`}>
                <PlusCircleIcon className="size-4" /> New
              </Link>
            </Button>
          </div>
        }
      />
      <TaskDetails task={{ id: taskId, caseId }} />
    </PageWrapper>
  );
}
