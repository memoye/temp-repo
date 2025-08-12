import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Task, TaskComment, TaskItem } from "@/types/tasks";
import { Tasks } from "@/services/tasks-manager";
import { showErrorToast } from "@/lib/toast";
import { ApiResponse, PaginatedRequestParams } from "@/types/common";
import type { ApiError } from "@/lib/api";
import { objectIsEmpty } from "@/lib/utils";
import { useSession } from "next-auth/react";

export function useTaskMutations(
  taskId?: Task["id"],
  options?: Partial<PaginatedRequestParams & { CaseNumber: string }>,
) {
  const { data: authData } = useSession();
  const queryClient = useQueryClient();

  const { CaseNumber: caseId, ...params } = options || {};

  // for list
  const multiKey =
    caseId && !objectIsEmpty(params)
      ? ["cases", "tasks", caseId, params]
      : caseId
        ? ["cases", "tasks", caseId]
        : ["cases", "tasks"];

  // for single
  const singleKey = ["cases", "tasks", taskId, "details"];

  /** optimistically update task status. */
  const updateStatus = useMutation({
    mutationKey: ["cases", "tasks", "update-status"],
    mutationFn: Tasks.updateStatus,
    onMutate: async ({ id, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: multiKey, exact: false });
      await queryClient.cancelQueries({ queryKey: singleKey, exact: false });

      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<ApiResponse<TaskItem>[]>(multiKey);
      const previousTask = queryClient.getQueryData<ApiResponse<Task>>(singleKey);

      // Optimistically update to the new value
      queryClient.setQueryData<ApiResponse<TaskItem[]>>(multiKey, (old) => {
        return {
          ...(old as ApiResponse<TaskItem[]>),
          payload:
            old?.payload?.map((task) => (task.id === id ? { ...task, status } : task)) || [],
        };
      });

      queryClient.setQueryData<ApiResponse<Task>>(singleKey, (old) => {
        return {
          ...(old as ApiResponse<Task>),
          payload: {
            ...old?.payload,
            status: status,
          },
        } as unknown as ApiResponse<Task>;
      });

      return { previousTasks, previousTask };
    },
    onError: (error, _, context) => {
      // If the mutation fails, use the context we saved
      const err = error as ApiError & { status: number };
      queryClient.setQueryData(multiKey, context?.previousTasks);
      queryClient.setQueryData(singleKey, context?.previousTask);

      showErrorToast(err.message || "An unknown error occured", {
        description: err.status < 500 ? null : "Please try again",
        closeButton: true,
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: multiKey, exact: false });
      queryClient.invalidateQueries({ queryKey: singleKey, exact: false });
    },
  });

  // Add comment
  const addComment = useMutation({
    mutationKey: [singleKey, "comment"],
    mutationFn: Tasks.createComment,
    onMutate: async ({ comment }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: singleKey, exact: false });

      // Snapshot the previous value
      const previousTask = queryClient.getQueryData<ApiResponse<Task>>(singleKey);

      // Optimistically update to the new value
      queryClient.setQueryData<ApiResponse<Task>>(singleKey, (old) => {
        return {
          ...(old as ApiResponse<Task>),
          payload: {
            ...old?.payload,
            comments: [
              ...(old?.payload.comments || []),
              {
                comment,
                createdBy: authData?.user.name || "",
                updatedBy: null,
              } as TaskComment,
            ],
          },
        } as unknown as ApiResponse<Task>;
      });

      return { previousTask };
    },

    onError: (error, _, context) => {
      // If the mutation fails, use the context we saved
      queryClient.setQueryData(singleKey, context?.previousTask);
      showErrorToast(error.message, { closeButton: true });
    },
    // Always refetch after error or success:
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", taskId] });
    },
  });

  const editTask = useMutation({
    mutationKey: [...singleKey, "edit"],
    mutationFn: Tasks.update,
    onMutate: async (newTask) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: singleKey, exact: false });

      // Snapshot the previous value
      const previousTask = queryClient.getQueryData<ApiResponse<Task>>(singleKey);

      // Optimistically update to the new value
      queryClient.setQueryData<ApiResponse<Task>>(singleKey, (old) => {
        return {
          ...(old as ApiResponse<Task>),
          payload: newTask,
        } as unknown as ApiResponse<Task>;
      });

      return { previousTask };
    },
    onError: (err) => {
      // If the mutation fails, use the context we saved
      showErrorToast(err.message || "An unknown error occured", {
        description: "Please try again",
        closeButton: true,
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: singleKey, exact: false });
    },
  });

  return { updateStatus, editTask, addComment };
}
