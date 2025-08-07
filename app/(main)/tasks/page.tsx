import { PageHeader } from "@/app/_components/page-header";
import { PageWrapper } from "@/app/_components/page-wrapper";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import CasesTable from "../cases/_components/cases-table";
import { CasesManager } from "@/services/case-manager";
import { QuickTasksStats } from "./_components/quick-tasks-stats";
import { TasksBoard } from "./_components/boards";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ perPage: string; page: string; title: string }>;
}) {
  const search = await searchParams;
  // const initialData = await CasesManager.getAll({
  //   Page: Number(search.page ?? 1),
  //   PageSize: Number(search.perPage ?? 20),
  //   Keyword: search.title ?? "",
  // });

  const tasks = await CasesManager.tasks.getAll();
  console.log(tasks);

  return (
    <PageWrapper className="space-y-6 py-4">
      <PageHeader
        title="Tasks"
        description="Manage and track all cases"
        pageActions={
          <Button type="button" asChild>
            <Link href="/tasks/new">
              <PlusIcon /> Create Task
            </Link>
          </Button>
        }
      />

      <QuickTasksStats />

      {/* <CasesTable
      //  initialData={initialData}
      /> */}

      {/* <TasksBoard /> */}
    </PageWrapper>
  );
}
