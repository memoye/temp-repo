"use client";

import { Connect } from "@/services/connect";
import { useQuery } from "@tanstack/react-query";

export function usePracticeAreasLookup() {
  const {
    data: practiceAreas,
    isLoading: isLoadingPracticeAreas,
    ...query
  } = useQuery({
    queryKey: ["lookups", "practiceAreas"],
    queryFn: Connect.lookups.getPracticeAreas,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    practiceAreas,
    isLoadingPracticeAreas,
    ...query,
  };
}
