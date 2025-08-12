"use client";

import { TasksBoard } from "@/app/(main)/tasks/_components/tasks-board";
import { TaskDetails } from "@/app/(main)/tasks/_components/task-details";
import { CasesManager } from "@/services/case-manager";
import { Case } from "@/types/cases";
import { useQuery } from "@tanstack/react-query";
import { useTasksQuery } from "@/hooks/use-tasks";
import { LoadingDots } from "@/components/ui/loading-dots";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/app/_components/page-header";
import { useQueryState } from "nuqs";
import { Button } from "@/components/ui/button";
import { LayoutDashboardIcon, Table2Icon, TableIcon } from "lucide-react";

export function CaseTasks({ caseData }: { caseData: Case }) {
  const [view, setView] = useQueryState("view", {
    defaultValue: "board",
    history: "replace",
  });

  function handleToggleView() {
    setView((prev) => (prev === "board" ? "table" : "board"));
  }

  const { tasks, isLoadingTasks } = useTasksQuery({
    params: { CaseNumber: caseData.id },
    enabled: Boolean(caseData.id),
  });

  if (isLoadingTasks)
    return (
      <div className="grid min-h-100 place-items-center">
        <LoadingDots className="text-muted-foreground" />
      </div>
    );

  return (
    <div className={cn("max-w-315")}>
      <PageHeader
        className="[&>section]:space-y-0.5"
        description={<span className="text-sm">Tasks related to this case</span>}
        pageActions={
          <div className="flex gap-2">
            <Button type="button" onClick={handleToggleView} variant="outline">
              {view === "table" ? (
                <>
                  <LayoutDashboardIcon className="animate-in fade-in slide-in-from-bottom" />{" "}
                  <span className="animate-in fade-in">Board</span>
                </>
              ) : (
                <>
                  <Table2Icon className="animate-in fade-in slide-in-from-bottom" />{" "}
                  <span className="animate-in fade-in">Table</span>
                </>
              )}
            </Button>
          </div>
        }
      >
        <h2 className="text-xl font-semibold text-foreground">Case Tasks</h2>
      </PageHeader>

      <div>{view === "board" ? <TasksBoard tasks={tasks ?? []} /> : <div>table</div>}</div>
    </div>
  );
}
