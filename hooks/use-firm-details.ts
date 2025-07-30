"use client";

import { Connect } from "@/services/connect";
import { useQuery } from "@tanstack/react-query";

export function useFirmDetails() {
  const {
    data,
    isLoading: isLoadingFirmDetails,
    ...q
  } = useQuery({
    queryKey: ["connect", "firm"],
    queryFn: Connect.getFirmDetails,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  return {
    firmDetails: data?.payload,
    isLoadingFirmDetails,
    ...q,
  };
}
