"use client";

import { Clients } from "@/services/clients-manager";
import { CaseContact } from "@/types/cases";
import { PaginatedRequestParams } from "@/types/common";
import { useQuery } from "@tanstack/react-query";
import { useCountriesLookup } from "./lookups/use-countries-lookup";

export function useFirmClients(params?: Partial<PaginatedRequestParams>) {
  const {
    data: clientsData,
    isLoading: isLoadingClients,
    isFetching: isFetchingClients,
    ...q
  } = useQuery({
    queryKey: ["clients", params],
    queryFn: () => Clients.getAll(params),
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const { countries } = useCountriesLookup();

  const clients: CaseContact[] =
    clientsData?.payload
      .filter((client) => Boolean(client.id))
      ?.map((client) => {
        const country = countries?.find((c) => c.code === client.country.code);

        return {
          contactId: client.id || "",
          dialCode: country?.dialCode || "",
          relationship: "Client",
          name: client.name || `${client?.firstName ?? ""} ${client?.surName ?? ""}`.trim(),
          email: client.email || "",
          phoneNumber: client.phoneNumber.replace(country?.dialCode || "", "") || "",
          contactType: client.type,
        };
      }) || [];

  return {
    clients,
    clientsData,
    isLoadingClients,
    isFetchingClients,
    ...q,
  };
}
