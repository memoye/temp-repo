import { CasesManager } from "@/services/case-manager";
import { LookupItem } from "@/types/common";
import { useQuery } from "@tanstack/react-query";

export function useCaseLookups() {
  const {
    data: caseLookupsData,
    isLoading: isLoadingCaseLookups,
    ...q
  } = useQuery({
    queryKey: ["lookups", "case-options"],
    queryFn: CasesManager.lookups.getStatuses,
    staleTime: Infinity,
    select: (data) => data.payload,
  });

  return {
    caseLookupsData,
    isLoadingCaseLookups,
    ...q,
  };
}

export function useCaseCourts(stateId?: LookupItem["id"]) {
  const {
    data: courts,
    isLoading: isLoadingCourts,
    ...q
  } = useQuery({
    queryKey: ["lookups", "court", stateId],
    queryFn: () => CasesManager.lookups.getCourts(stateId),
    select: (data) => data?.payload,
    enabled: !!stateId,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    courts,
    isLoadingCourts,
    ...q,
  };
}

export function useCaseLocations() {
  const {
    data: locations,
    isLoading: isLoadingLocations,
    ...q
  } = useQuery({
    queryKey: ["lookups", "states"],
    queryFn: CasesManager.lookups.getLocations,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    locations,
    isLoadingLocations,
    ...q,
  };
}

export function useCaseDocumentCategories() {
  const {
    data: documentCategories,
    isLoading: isLoadingDocumentCategories,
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
    documentCategories,
    isLoadingDocumentCategories,
    ...q,
  };
}

export function useCaseCustomFields() {
  const {
    data: customFields,
    isLoading: isLoadingCustomFields,
    ...q
  } = useQuery({
    queryKey: ["lookups", "custom-fields"],
    queryFn: CasesManager.lookups.getCustomFields,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    customFields,
    isLoadingCustomFields,
    ...q,
  };
}
