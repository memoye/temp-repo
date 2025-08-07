import { CasesManager } from "@/services/case-manager";
import { useQuery } from "@tanstack/react-query";

export function useDocumentCategories() {
  const {
    data: docCats,
    isLoading: isLoadingDocCats,
    ...q
  } = useQuery({
    queryKey: ["lookups", "document-categories"],
    queryFn: CasesManager.lookups.getDocumentCategories,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    docCats,
    isLoadingDocCats,
    ...q,
  };
}
