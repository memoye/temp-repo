"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useIPData } from "@/hooks/use-ip-data";
import { clientTypeOptions } from "@/lib/input-fields-options";
import { clientSchema } from "@/schemas/client-schema";
import { Connect } from "@/services/connect";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { Client } from "@/types/clients";
import type { Country, CountryCode } from "@/types/common";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ClientTypes } from "@/lib/enum-values";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoading,
} from "@/components/ui/combobox";
import { Building2Icon, UserIcon } from "lucide-react";
import { BasicEditor } from "@/components/editor/basic";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useRouter } from "next/navigation";
import { Clients } from "@/services/clients-manager";
// import Link from "next/link";
import { Textarea } from "@/components/ui/textarea";
import { useQueryState } from "nuqs";

interface ClientFormProps {
  clientToCreate?: string;
  existingClient?: Partial<Client>;
  onSubmitSuccess?: (values?: Client & { id: string; name: string }) => void;
  onCancel?: () => void;
  className?: string;
}

export function ClientForm({
  existingClient,
  onSubmitSuccess,
  onCancel,
  className,
  clientToCreate,
}: ClientFormProps) {
  const [clientName] = useQueryState("clientName", {
    defaultValue: clientToCreate || "",
  });
  console.log({ clientName });
  const _clientToCreate = clientName?.split(" ");
  const router = useRouter();
  const queryClient = useQueryClient();

  const [continueTo] = useQueryState("continue", {
    history: "replace",
  });

  const { mutate: createClient, isPending: isCreatingClient } = useMutation({
    mutationKey: ["onboarding", "create-account"],
    mutationFn: Clients.create,
    onError: (error) => {
      showErrorToast(error?.message || "An error occured. Please try again", {
        closeButton: true,
        description: error?.message || (
          <>
            If error persists, Contact{" "}
            <a
              className="text-primary underline"
              href={`mailto:hello@chronica.legal?subject=${encodeURIComponent("Sign Up Error - ")}Code:${error}`}
              target="_blank"
              rel="noreferrer"
            >
              hello@chronica.legal
            </a>
          </>
        ),
      });
    },
    onSuccess: (data) => {
      showSuccessToast(data?.message || "New Client Created!", {
        description: (
          <>
            A new record has been created for{" "}
            <span className="font-semibold italic">{data.payload.name}</span>.
          </>
        ),
        closeButton: true,
      });

      onSubmitSuccess?.(data?.payload);
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      if (continueTo) router.replace(continueTo);
    },
  });
  const isPending = isCreatingClient;

  const form = useForm<Client>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      type: 1,
      firstName: _clientToCreate?.[0] || "",
      surName: _clientToCreate?.[1] || "",
      organization: "",
      email: "",
      phoneNumber: "",
      clientReference: "",
      ...existingClient,
      country: {
        name: "",
        dialCode: "",
        code: "",
        ...existingClient?.country,
      },
      address: {
        state: "",
        city: "",
        postalCode: "",
        street: "",
        ...existingClient?.address,
      },
    },
    disabled: isPending,
  });

  const { ipCountryCode } = useIPData();
  const { data: countriesData, isLoading: isLoadingCountries } = useSuspenseQuery({
    queryKey: ["lookups", "countries"],
    queryFn: Connect.lookups.getCountries,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const countries = countriesData?.map((c) => c.code);

  const { data: states, isLoading: isLoadingStates } = useQuery({
    queryKey: ["lookups", "states", selectedCountry],
    queryFn: () => Connect.lookups.getStates(selectedCountry?.code || ipCountryCode),
    select: (data) => data?.payload,
    enabled: !!selectedCountry?.code,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  const { data: cities, isLoading: isLoadingCities } = useQuery({
    queryKey: ["lookups", "cities", form.watch("address.state")],
    queryFn: () => Connect.lookups.getCities(form.watch("address.state")),
    select: (data) => data?.payload,
    enabled: !!form.watch("address.state"),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  const handleCountrySelect = (country: CountryCode) => {
    const currentCountry = countriesData?.find((c) => c.code === country);
    setSelectedCountry(currentCountry || null);
    form.setValue("country.dialCode", currentCountry?.dialCode || "");
    form.setValue("country.code", currentCountry?.code || "");
    form.setValue("country.name", currentCountry?.name || "");
  };

  function onSubmit(values: Client) {
    const payload = {
      ...values,
      type: Number(values.type),
      phoneNumber: values.phoneNumber?.replace(form.watch("country.dialCode"), ""),
    };

    createClient(payload);
  }

  return (
    <Form {...form}>
      <form
        className={cn("@container/client-form space-y-4", className)}
        onSubmit={form.handleSubmit(onSubmit)}
        aria-labelledby="client-form-title"
      >
        <h2 id="client-type-label" className="font-semibold">
          Client Type
        </h2>
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem aria-labelledby="client-type-label">
              <FormDescription>Select client type</FormDescription>
              <FormControl className="mt-1">
                <RadioGroup
                  defaultValue={String(field.value)}
                  value={String(field.value)}
                  onValueChange={(value) => {
                    if (value === String(ClientTypes.Individual))
                      form.setValue("organization", "");
                    field.onChange(Number(value));
                  }}
                  className={cn(
                    "flex w-full gap-6 border p-3 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
                    {
                      "rounded-l-sm rounded-r-md": ClientTypes.Individual,
                      "rounded-l-md rounded-r-sm": ClientTypes.Organization,
                    },
                  )}
                  // Keyboard navigation
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                      e.preventDefault();
                      const options = clientTypeOptions.map((opt) => String(opt.value));
                      const currentIndex = options.indexOf(String(field.value));
                      let nextIndex = 0;

                      if (e.key === "ArrowLeft") {
                        nextIndex = currentIndex <= 0 ? options.length - 1 : currentIndex - 1;
                      } else {
                        nextIndex = currentIndex >= options.length - 1 ? 0 : currentIndex + 1;
                      }

                      field.onChange(Number(options[nextIndex]));
                    }
                  }}
                >
                  {clientTypeOptions.map((type) => (
                    <div key={type.value} className="relative min-w-30 flex-1">
                      <RadioGroupItem
                        value={String(type.value)}
                        id={`client-type-${type.label}`}
                        className="peer absolute top-2 right-2"
                        aria-labelledby={`client-type-label-${type.label}`}
                        // Make each option focusable with tab
                        tabIndex={String(type.value) === String(field.value) ? 0 : -1}
                        onFocus={() => {
                          // Update value when an option receives focus via tab
                          if (String(type.value) !== String(field.value)) {
                            field.onChange(Number(type.value));
                          }
                        }}
                      />
                      <FormLabel
                        htmlFor={`client-type-${type.label}`}
                        id={`client-type-label-${type.label}`}
                        className={cn(
                          "flex h-full flex-col items-center justify-center gap-2 rounded-md border-2 p-4",
                          "cursor-pointer transition-colors hover:bg-accent/20",
                          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:outline-none",
                          "peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5",
                          String(type.value) === String(field.value)
                            ? "border-primary bg-secondary text-primary"
                            : "border-input",
                        )}
                      >
                        {
                          {
                            [ClientTypes.Individual]: (
                              <UserIcon className="size-6" aria-hidden="true" />
                            ),
                            [ClientTypes.Organization]: (
                              <Building2Icon className="size-6" aria-hidden="true" />
                            ),
                          }[type.value]
                        }
                        <span className="text-center text-sm font-medium">{type.label}</span>
                      </FormLabel>
                    </div>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <h2 id="client-type-label" className="font-semibold">
          Basic Information
        </h2>
        <div className="grid w-full grid-cols-1 gap-x-6 gap-y-5 @xl/client-form:grid-cols-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel aria-required>First Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="John"
                    className={cn(
                      "bg-transparent",
                      fieldState.invalid ? "border-destructive" : "",
                    )}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="surName"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel aria-required>Surname</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Doe"
                    className={cn(
                      "bg-transparent",
                      fieldState.invalid ? "border-destructive" : "",
                    )}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex w-full flex-col gap-x-6 gap-y-5 @xl/client-form:flex-row">
          {form.watch("type") === ClientTypes.Organization && (
            <FormField
              control={form.control}
              name="organization"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel aria-required>Organization</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Acme Inc."
                      className={cn(
                        "bg-transparent",
                        fieldState.invalid ? "border-destructive" : "",
                      )}
                      {...field}
                      required
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="clientReference"
            render={({ field, fieldState }) => (
              <FormItem className="flex-1">
                <FormLabel>Client Reference</FormLabel>
                <FormControl>
                  <Input
                    placeholder="123ABC"
                    className={cn(
                      "bg-transparent",
                      fieldState.invalid ? "border-destructive" : "",
                    )}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid w-full grid-cols-1 gap-x-6 gap-y-5 @xl/client-form:grid-cols-2">
          <FormField
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel aria-required>Email Address</FormLabel>
                <FormControl>
                  <Input
                    placeholder="example@mail.com"
                    type="email"
                    className={fieldState.invalid ? "border-destructive" : ""}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel aria-required>Phone Number</FormLabel>
                <FormControl>
                  <PhoneInput
                    key={String(isLoadingCountries)}
                    className={fieldState.error && "border-destructive"}
                    loadingCountries={isLoadingCountries}
                    countries={countries}
                    placeholder="0801 234 5678"
                    {...field}
                    hasError={fieldState.invalid}
                    onCountryChange={(country) => handleCountrySelect(country!)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h2 className="font-semibold">Address</h2>

        <FormField
          control={form.control}
          name="address.street"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel aria-required>Street Address</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="123 Main Street"
                  className={cn(
                    "bg-transparent",
                    fieldState.invalid ? "border-destructive" : "",
                  )}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex w-full justify-stretch gap-x-7 gap-y-5 max-sm:flex-col">
          <FormField
            control={form.control}
            name="address.state"
            render={({ field, fieldState }) => (
              <FormItem className="flex-1">
                <FormLabel aria-required>{selectedCountry?.stateLabel || "State"}</FormLabel>
                <Combobox
                  type="single"
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.resetField("address.city");
                  }}
                >
                  <FormControl>
                    <ComboboxInput
                      disabled={isPending}
                      autoComplete={"none"}
                      className={cn(field.value && "placeholder:text-foreground")}
                      placeholder={
                        isLoadingStates
                          ? "Loading..."
                          : field.value
                            ? states?.find((s) => String(s.id) === String(field.value))?.name
                            : "Search state"
                      }
                      error={fieldState.invalid}
                    />
                  </FormControl>
                  <ComboboxContent>
                    <ComboboxGroup>
                      {isLoadingStates ? (
                        <ComboboxLoading />
                      ) : (
                        <>
                          <ComboboxEmpty>No results.</ComboboxEmpty>
                          {states?.map((state) => (
                            <ComboboxItem key={state.id} value={state.id}>
                              {state.name}
                            </ComboboxItem>
                          ))}
                        </>
                      )}
                    </ComboboxGroup>
                  </ComboboxContent>
                </Combobox>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.watch("address.state") && (
            <FormField
              control={form.control}
              name="address.city"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel aria-required>City</FormLabel>
                  <Combobox type="single" value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <ComboboxInput
                        disabled={isPending}
                        autoComplete={"none"}
                        className={cn(field.value && "placeholder:text-foreground")}
                        placeholder={
                          isLoadingCities
                            ? "Loading..."
                            : field.value
                              ? cities?.find((s) => String(s.id) === String(field.value))?.name
                              : "Search state"
                        }
                        error={fieldState.invalid}
                      />
                    </FormControl>
                    <ComboboxContent>
                      <ComboboxGroup>
                        {isLoadingCities ? (
                          <ComboboxLoading />
                        ) : (
                          <>
                            <ComboboxEmpty>No results.</ComboboxEmpty>
                            {cities?.map((city) => (
                              <ComboboxItem key={city.id} value={city.id}>
                                {city.name}
                              </ComboboxItem>
                            ))}
                          </>
                        )}
                      </ComboboxGroup>
                    </ComboboxContent>
                  </Combobox>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <FormField
          control={form.control}
          name="address.postalCode"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Postal Code</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter postal code."
                  className={cn(
                    "bg-transparent",
                    fieldState.invalid ? "border-destructive" : "",
                  )}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormItem>
          <FormLabel>Note</FormLabel>
          <FormControl>
            <BasicEditor onHTMLChange={(html) => console.log({ html })} />
          </FormControl>
          <FormMessage />
        </FormItem>

        <div className="mt-6 flex items-center justify-end gap-4">
          <Button
            onClick={() => onCancel?.()}
            variant="ghost"
            type="button"
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            Save Client
          </Button>
        </div>
      </form>
    </Form>
  );
}
