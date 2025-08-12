"use client";

import { Connect } from "@/services/connect";
import { useQuery } from "@tanstack/react-query";

export function useFirmSizesLookup() {
  const {
    data: firmSizes,
    isLoading: isLoadingFirmSizes,
    ...query
  } = useQuery({
    queryKey: ["lookups", "firmSizes"],
    queryFn: Connect.lookups.getFirmSizes,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  return {
    firmSizes,
    isLoadingFirmSizes,
    ...query,
  };
}
