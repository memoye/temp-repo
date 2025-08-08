import { TasksBoard } from "@/app/(main)/tasks/_components/tasks-boards";
import { TaskDetails } from "@/app/(main)/tasks/_components/task-details";
import { CasesManager } from "@/services/case-manager";
import { Case } from "@/types/cases";
import { useQuery } from "@tanstack/react-query";

export function CaseTasks({ caseData }: { caseData: Case }) {
  const queryKey = ["tasks", caseData.id];

  const { data: tasksData } = useQuery({
    queryKey,
    queryFn: () => CasesManager.tasks.getAll({ CaseNumber: caseData.id, PageSize: 1000 }),
    enabled: !!caseData.id,
  });

  if (!tasksData) return null;

  return (
    <>
      <TasksBoard tasks={tasksData?.payload ?? []} queryKey={queryKey} />
      <TaskDetails task={tasksData?.payload[0]} />
    </>
  );
}
