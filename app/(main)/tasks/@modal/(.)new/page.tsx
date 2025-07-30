import { RouteFormModal } from "@/app/_components/form-modal";
import { TaskForm } from "../../_components/task-form";

export default function NewTaskPage() {
  return (
    <RouteFormModal>
      This is the new task page
      <TaskForm />
    </RouteFormModal>
  );
}
