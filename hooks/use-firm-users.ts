"use client";

import { Connect } from "@/services/connect";
import { CaseContact } from "@/types/cases";
import { PaginatedRequestParams } from "@/types/common";
import { useQuery } from "@tanstack/react-query";

export function useFirmUsers(params?: Partial<PaginatedRequestParams>) {
  const {
    data: firmUsersData,
    isLoading: isLoadingFirmUsers,
    ...q
  } = useQuery({
    queryKey: ["connect", "users", params],
    queryFn: () => Connect.users.getAll(params),
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const firmUsers: CaseContact[] =
    firmUsersData?.payload
      .filter((user) => Boolean(user.userId))
      ?.map((user) => ({
        contactId: user.userId || "",
        dialCode: user.dialCode || "",
        relationship: "",
        name: user.name || `${user?.firstName ?? ""} ${user?.surName ?? ""}`.trim(),
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
      })) || [];

  return {
    firmUsers,
    firmUsersData,
    isLoadingFirmUsers,
    ...q,
  };
}
