"use client";

import { Connect } from "@/services/connect";
import { useQuery } from "@tanstack/react-query";

export function useCountriesLookup() {
  const {
    data: countries,
    isLoading: isLoadingCountries,
    ...query
  } = useQuery({
    queryKey: ["lookups", "countries"],
    queryFn: Connect.lookups.getCountries,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  const countryCodes = countries?.map((c) => c.code);

  return {
    countries,
    countryCodes,
    isLoadingCountries,
    ...query,
  };
}
