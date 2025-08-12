"use client";

import { customFetch } from "@/lib/api";
import { User } from "@/types/connect";
import { useQuery } from "@tanstack/react-query";

export async function getUserDetails(userId: string) {
  const response = await customFetch<User>(`/api/users/${userId}`, {
    method: "GET",
  });
  return response;
}

export function useUserDetails(userId: string) {
  return useQuery({
    queryKey: ["users", userId],
    queryFn: () => getUserDetails(userId),
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: !!userId,
  });
}
