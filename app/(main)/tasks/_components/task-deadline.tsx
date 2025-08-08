import { formatDate } from "@/lib/__format";
import { cn } from "@/lib/utils";

export function getTaskDeadlineInfo(dueDateISO?: string) {
  if (!dueDateISO) return;

  // Parse the due date
  const today = new Date();
  const dueDate = new Date(dueDateISO);

  // Calculate the difference in days
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const daysDifference = Math.ceil((dueDate.getTime() - today.getTime()) / millisecondsPerDay);

  // Format options for the due date
  // const formatOptions: Intl.DateTimeFormatOptions = {
  //   weekday: "short",
  //   month: "short",
  //   day: "numeric",
  //   year: "numeric",
  // };

  // Determine the task state and create a message
  let result = {
    state: "not_due",
    message: `Due on ${formatDate(dueDate)}`,
  };

  if (daysDifference < 0) {
    // Overdue
    result = {
      state: "overdue",
      message: `${Math.abs(daysDifference)} ${Math.abs(daysDifference) === 1 ? "day" : "days"} overdue`,
    };
  } else if (daysDifference === 0) {
    // Due today
    result = {
      state: "due_today",
      message: "Due today",
    };
  } else if (daysDifference <= 3) {
    // Due in 3 days or less
    if (daysDifference === 1) {
      result = {
        state: "due_in",
        message: "Due tomorrow",
      };
    } else {
      result = {
        state: "due_in",
        message: `Due in ${daysDifference} ${daysDifference === 1 ? "day" : "days"}`,
      };
    }
  }

  return result;
}

const COLORS = {
  not_due: "var(--color-foreground)",
  overdue: "var(--color-red-500)",
  due_today: "var(--color-destructive)",
  due_in: "var(--color-orange-500)",
};

export const TaskDeadline = ({ dueDate }: { dueDate: string }) => {
  const { state, message } = getTaskDeadlineInfo(dueDate) as {
    state: "not_due" | "overdue" | "due_today" | "due_in";
    message: string;
  };

  if (state === "not_due") return null;

  return (
    <span
      className="bg-opacity-15 inline-block rounded-xl text-[10px] font-medium text-nowrap"
      style={{ color: COLORS[state] }}
    >
      {message}
    </span>
  );
};
