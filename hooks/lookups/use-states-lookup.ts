"use client";

import { Connect } from "@/services/connect";
import { useQuery } from "@tanstack/react-query";
import { useIPData } from "../use-ip-data";
import { CountryCode } from "@/types/common";

export function useStatesLookup(countryCode?: string, options?: { enabled?: boolean }) {
  const { ipCountryCode } = useIPData();
  const code = (countryCode || ipCountryCode) as CountryCode;

  const {
    data: states,
    isLoading: isLoadingStates,
    ...statesQuery
  } = useQuery({
    queryKey: ["lookups", "states", code],
    queryFn: () => Connect.lookups.getStates(code),
    select: (data) => data?.payload,
    enabled: options?.enabled,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    states,
    isLoadingStates,
    ...statesQuery,
  };
}
