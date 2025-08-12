"use client";

import { Connect } from "@/services/connect";
import { LookupItem } from "@/types/common";
import { useQuery } from "@tanstack/react-query";

export function useCitiesLookup(stateId?: LookupItem["id"]) {
  const {
    data: cities,
    isLoading: isLoadingCities,
    ...query
  } = useQuery({
    queryKey: ["lookups", "cities", stateId],
    queryFn: () => Connect.lookups.getCities(stateId || ""),
    select: (data) => data?.payload,
    enabled: !!stateId,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    cities,
    isLoadingCities,
    ...query,
  };
}
