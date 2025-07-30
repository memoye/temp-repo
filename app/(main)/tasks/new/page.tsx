import { PageWrapper } from "@/app/_components/page-wrapper";
import { TaskForm } from "../_components/task-form";
import { PageHeader } from "@/app/_components/page-header";
import type { Metadata } from "next";
import { BackButton } from "@/app/_components/back-button";
import { Button } from "@/components/ui/button";
import { SaveIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "New Task",
  description: "Create a new task",
};

export default function NewTaskPage() {
  return (
    <PageWrapper>
      <BackButton fallback="/tasks" />
      <PageHeader
        title="New Task"
        description="Create a new task"
        className="flex-col-reverse"
        pageActions={
          <Button asChild>
            <label htmlFor="submit-task">
              <SaveIcon /> Save
            </label>
          </Button>
        }
      />

      <TaskForm />
    </PageWrapper>
  );
}
