import { useQuery } from "@tanstack/react-query";
import { Tasks } from "@/services/tasks-manager";
import type { Case } from "@/types/cases";
import type { PaginatedRequestParams } from "@/types/common";
import { objectIsEmpty } from "@/lib/utils";

export function useTasksQuery(options?: {
  enabled?: boolean;
  params?: Partial<PaginatedRequestParams & { CaseNumber: string }>;
}) {
  const { CaseNumber: caseId, ...params } = options?.params || {};
  const queryKey =
    caseId && !objectIsEmpty(params)
      ? ["cases", "tasks", caseId, params]
      : caseId
        ? ["cases", "tasks", caseId]
        : ["cases", "tasks"];

  const {
    isLoading: isLoadingTasks,
    isFetching: isFetchingTasks,
    refetch: refetchTasks,
    ...query
  } = useQuery({
    queryKey,
    queryFn: () => Tasks.getAll({ CaseNumber: caseId, PageSize: 1000, ...params }),
    enabled: options?.enabled,
  });

  return {
    tasks: query.data?.payload,
    isLoadingTasks,
    isFetchingTasks,
    refetchTasks,
    queryKey,
    ...query,
  };
}
