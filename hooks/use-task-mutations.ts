import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TaskItem } from "@/types/tasks";
import { Tasks } from "@/services/tasks-manager";
import { showErrorToast } from "@/lib/toast";
import { ApiResponse } from "@/types/common";
import { ApiError } from "@/lib/api";

export function useTaskMutations(queryKey?: Array<any>) {
  const queryClient = useQueryClient();

  const updateStatus = useMutation({
    mutationFn: Tasks.updateStatus,
    onMutate: async ({ id, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKey || ["tasks"] });

      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<ApiResponse<TaskItem>[]>(["tasks"]);

      // Optimistically update to the new value
      queryClient.setQueryData<ApiResponse<TaskItem[]>>(queryKey || ["tasks"], (old) => ({
        ...(old as ApiResponse<TaskItem[]>),
        payload:
          old?.payload?.map((task) => (task.id === id ? { ...task, status } : task)) || [],
      }));

      return { previousTasks };
    },
    onError: (error, variables, context) => {
      // If the mutation fails, use the context we saved
      const err = error as ApiError & { status: number };
      queryClient.setQueryData(queryKey || ["tasks"], context?.previousTasks);
      showErrorToast(err.message || "An unknown error occured", {
        description: err.status < 500 ? null : "Please try again",
        closeButton: true,
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: queryKey || ["tasks"] });
    },
  });

  const editTask = useMutation({
    mutationFn: Tasks.update,
    onMutate: async ({ id, ...newTask }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKey || ["tasks"] });

      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<ApiResponse<TaskItem>[]>(["tasks"]);

      // Optimistically update to the new value
      queryClient.setQueryData<ApiResponse<TaskItem[]>>(queryKey || ["tasks"], (old) => ({
        ...(old as ApiResponse<TaskItem[]>),
        payload:
          (old?.payload?.map((task) =>
            task.id === id ? { ...task, ...newTask } : task,
          ) as TaskItem[]) || [],
      }));

      return { previousTasks };
    },
    onError: (err, _, context) => {
      // If the mutation fails, use the context we saved
      queryClient.setQueryData(queryKey || ["tasks"], context?.previousTasks);
      showErrorToast(err.message || "An unknown error occured", {
        description: "Please try again",
        closeButton: true,
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: queryKey || ["tasks"] });
    },
  });

  return { updateStatus, editTask };
}
