"use client";

import { useFormContext } from "react-hook-form";
import { z } from "zod";
import { CaseBillingMethods } from "@/lib/enum-values";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberInput } from "@/components/ui/number-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CaseFormStepsValues } from "@/types/cases";
import { useCaseLookups } from "@/hooks/lookups/use-case-lookups";
import { useFirmUsers } from "@/hooks/use-firm-users";
import { useFirmClients } from "@/hooks/use-firm-clients";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLoading,
  ComboboxTag,
  ComboboxTagsInput,
} from "@/components/ui/combobox";
import Link from "next/link";
import { useState } from "react";
import { useDebounceValue } from "@/hooks/use-debounce-value";
import { cn } from "@/lib/utils";

export const billingPreferencesSchema = z.object({
  isBillable: z.boolean({ required_error: "Specify if case is billable" }),
  billingPreference: z.object({
    billingMethod: z
      .number()
      .refine((value) => Object.values(CaseBillingMethods).includes(value), {
        message: "Select billing method",
      })
      .optional(),
    amount: z.number().min(0, "Amount must be positive").optional(),
    courtAppearanceFee: z.number().min(0, "Fee must be positive").optional(),
    budgetNotificationSettings: z.object({
      amount: z.number().min(0, "Amount must be positive").optional(),
      isPercentage: z.boolean().default(false),
      value: z
        .number()
        .min(0, "Value must be positive")
        .max(100, "Percentage cannot exceed 100%")
        .optional(),
    }),
    balanceNotificationSettings: z.object({
      amount: z.number().min(0, "Amount must be positive").optional(),
      isPercentage: z.boolean().default(false),
      value: z
        .number()
        .min(0, "Value must be positive")
        .max(100, "Percentage cannot exceed 100%")
        .optional(),
    }),
  }),
  sendInvoiceToAll: z.boolean({ required_error: "Specify if invoice should be sent to all" }),
});

export function BillingPreferencesStep({ className }: { className?: string }) {
  const form = useFormContext<CaseFormStepsValues>();

  const [searchUser, _setSearchUser] = useState("");
  const { caseLookupsData } = useCaseLookups();
  const billingMethods = caseLookupsData?.billingMethod || [];

  const debouncedSearch = useDebounceValue(searchUser, 500);

  const { firmUsers, isLoadingFirmUsers } = useFirmUsers({ Keyword: debouncedSearch });
  const { clients, isLoadingClients } = useFirmClients({ Keyword: debouncedSearch });

  const userGroups = [
    {
      name: "Clients",
      options:
        clients?.map((client) => ({
          value: client.contactId || client.email,
          label: `${client.name} (${client.email})`,
          ...client,
        })) || [],
      loading: isLoadingClients,
      newPath: "/clients/new",
      newLabel: "client",
    },
    {
      name: "Users",
      options: firmUsers.map((user) => ({
        value: user.contactId || user.email,
        label: `${user.name} (${user.email})`,
        ...user,
      })),
      loading: isLoadingFirmUsers,
      newPath: "/users/new",
      newLabel: "user",
    },
  ];

  const isBillable = form.watch("billing.isBillable");

  return (
    <div className={cn("@container/billing-step space-y-4", className)}>
      <div className="space-y-4">
        <FormField
          control={form.control}
          name="billing.isBillable"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start gap-2 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => {
                    form.resetField("billing.billingPreference");
                    form.resetField("billing.sendInvoiceToAll");
                    field.onChange(v);
                  }}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>This case is billable</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {isBillable && (
          <>
            <div className="space-y-4 rounded-md border p-4">
              <h3 className="text-sm font-medium">Billing Preferences</h3>
              <div className="grid gap-x-6 pt-4 @lg/billing-step:grid-cols-2">
                <FormField
                  control={form.control}
                  name="billing.billingPreference.billingMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Billing Method</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value ? String(field.value) : undefined}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select billing method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {billingMethods.map((option) => (
                            <SelectItem key={String(option.id)} value={String(option.id)}>
                              {option.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="billing.billingPreference.courtAppearanceFee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Court Appearance Fee</FormLabel>
                      <FormControl>
                        <NumberInput
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder="0.00"
                          decimalScale={2}
                          prefix="₦"
                          thousandSeparator=","
                          allowNegative={false}
                          fixedDecimalScale
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4 rounded-md border p-4">
                <h4 className="text-sm font-medium">Budget Notifications</h4>

                <FormField
                  control={form.control}
                  name="billing.billingPreference.budgetNotificationSettings.isPercentage"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(v) => {
                            field.onChange(v);
                            form.setValue(
                              "billing.billingPreference.budgetNotificationSettings.value",
                              0,
                            );
                            form.setValue(
                              "billing.billingPreference.budgetNotificationSettings.amount",
                              0,
                            );
                          }}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">Set as percentage</FormLabel>
                    </FormItem>
                  )}
                />

                {form.watch(
                  "billing.billingPreference.budgetNotificationSettings.isPercentage",
                ) ? (
                  <FormField
                    key={String(
                      form.watch(
                        "billing.billingPreference.budgetNotificationSettings.isPercentage",
                      ),
                    )}
                    control={form.control}
                    name="billing.billingPreference.budgetNotificationSettings.value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel aria-required>Percentage Threshold</FormLabel>
                        <FormDescription>
                          Notify when the budget reaches this percentage
                        </FormDescription>
                        <FormControl>
                          <NumberInput
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder="0"
                            suffix="%"
                            max={100}
                            decimalScale={0}
                            allowNegative={false}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <FormField
                    key={String(
                      form.watch(
                        "billing.billingPreference.budgetNotificationSettings.isPercentage",
                      ),
                    )}
                    control={form.control}
                    name="billing.billingPreference.budgetNotificationSettings.amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel aria-required>Amount Threshold</FormLabel>
                        <FormDescription>
                          Notify when the budget reaches this amount
                        </FormDescription>
                        <FormControl>
                          <NumberInput
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder="0.00"
                            prefix="₦"
                            decimalScale={2}
                            allowNegative={false}
                            fixedDecimalScale
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="billing.budgetNotifications"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel aria-required>Send Budget notifications to</FormLabel>
                      <Combobox
                        type="multiple"
                        value={field.value?.map((v) => v?.contactId || v?.email || "")}
                        onValueChange={(newVal) => {
                          const selected = [...clients, ...firmUsers].filter((u) =>
                            newVal.includes(u?.contactId || u?.email || ""),
                          );

                          field.onChange(selected);
                        }}
                      >
                        <FormControl>
                          <ComboboxTagsInput
                            placeholder={
                              userGroups.some((o) => o.loading) ? "Loading..." : "Select users"
                            }
                            disabled={field.disabled}
                            error={fieldState.invalid}
                            autoComplete="none"
                          >
                            {field.value && field.value?.length > 0 && (
                              <>
                                {field.value?.map((value, idx) => {
                                  return (
                                    <ComboboxTag
                                      key={`${value?.contactId} ${idx}`}
                                      value={value?.contactId || value?.email || ""}
                                    >
                                      {
                                        [...clients, ...firmUsers].find(
                                          (option) =>
                                            (option.contactId || option.email || "") ===
                                            (value?.contactId || option.email || ""),
                                        )?.name
                                      }
                                    </ComboboxTag>
                                  );
                                })}
                              </>
                            )}
                          </ComboboxTagsInput>
                        </FormControl>
                        <ComboboxContent>
                          {userGroups.map((group, idx) => (
                            <ComboboxGroup key={idx} className="mb-4" heading={group.name}>
                              {group.loading ? (
                                <ComboboxLoading />
                              ) : (
                                <>
                                  <ComboboxEmpty>No results.</ComboboxEmpty>
                                  {group.options?.map((option) => (
                                    <ComboboxItem
                                      key={option?.contactId || option.email || ""}
                                      value={option?.contactId || option.email || ""}
                                    >
                                      {option?.name || ""}
                                    </ComboboxItem>
                                  ))}
                                </>
                              )}
                              <Button
                                className="text-primary mt-0.5 w-full justify-start text-start text-sm"
                                type="button"
                                asChild
                                variant="ghost"

                                // disabled={isFetchingClients}
                              >
                                <Link
                                  href={`${group.newPath}${searchUser ? `?clientName=${searchUser}` : ""}`}
                                >
                                  <>Add new {group.newLabel}</>
                                </Link>
                              </Button>
                            </ComboboxGroup>
                          ))}
                        </ComboboxContent>
                      </Combobox>
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4 rounded-md border p-4">
                <h4 className="text-sm font-medium">Balance Notifications</h4>
                <FormField
                  control={form.control}
                  name="billing.billingPreference.balanceNotificationSettings.isPercentage"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center gap-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal">Set as percentage</FormLabel>
                    </FormItem>
                  )}
                />

                {form.watch(
                  "billing.billingPreference.balanceNotificationSettings.isPercentage",
                ) ? (
                  <FormField
                    key={String(
                      form.watch(
                        "billing.billingPreference.balanceNotificationSettings.isPercentage",
                      ),
                    )}
                    control={form.control}
                    name="billing.billingPreference.balanceNotificationSettings.value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel aria-required>Percentage Threshold</FormLabel>
                        <FormDescription>
                          Notify when the balance reaches this percentage
                        </FormDescription>
                        <FormControl>
                          <NumberInput
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder="0"
                            suffix="%"
                            max={100}
                            decimalScale={0}
                            allowNegative={false}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <FormField
                    key={String(
                      form.watch(
                        "billing.billingPreference.balanceNotificationSettings.isPercentage",
                      ),
                    )}
                    control={form.control}
                    name="billing.billingPreference.balanceNotificationSettings.amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel aria-required>Amount Threshold</FormLabel>
                        <FormDescription>
                          Notify when the balance reaches this amount
                        </FormDescription>
                        <FormControl>
                          <NumberInput
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder="0.00"
                            prefix="₦"
                            decimalScale={2}
                            allowNegative={false}
                            fixedDecimalScale
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="billing.balanceNotifications"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel aria-required>Send Balance notifications to</FormLabel>
                      <Combobox
                        type="multiple"
                        value={field.value?.map((v) => v?.contactId || v?.email || "")}
                        onValueChange={(newVal) => {
                          const selected = [...clients, ...firmUsers].filter((u) =>
                            newVal.includes(u?.contactId || u?.email || ""),
                          );
                          field.onChange(selected);
                        }}
                      >
                        <FormControl>
                          <ComboboxTagsInput
                            placeholder={
                              userGroups.some((o) => o.loading) ? "Loading..." : "Select users"
                            }
                            disabled={field.disabled}
                            error={fieldState.invalid}
                            autoComplete="none"
                          >
                            {field.value && field.value?.length > 0 && (
                              <>
                                {field.value?.map((value) => {
                                  return (
                                    <ComboboxTag
                                      key={value?.contactId || value?.email}
                                      value={value?.contactId || value?.email || ""}
                                    >
                                      {
                                        [...clients, ...firmUsers].find(
                                          (option) =>
                                            (option.contactId || option.email || "") ===
                                            (value?.contactId || option.email || ""),
                                        )?.name
                                      }
                                    </ComboboxTag>
                                  );
                                })}
                              </>
                            )}
                          </ComboboxTagsInput>
                        </FormControl>
                        <ComboboxContent>
                          {userGroups.map((group) => (
                            <ComboboxGroup
                              key={group.name}
                              className="mb-4"
                              heading={group.name}
                            >
                              {group.loading ? (
                                <ComboboxLoading />
                              ) : (
                                <>
                                  <ComboboxEmpty>No results.</ComboboxEmpty>
                                  {group.options?.map((option) => (
                                    <ComboboxItem
                                      key={option?.contactId || option.email || ""}
                                      value={option?.contactId || option.email || ""}
                                    >
                                      {option?.name || ""}
                                    </ComboboxItem>
                                  ))}
                                </>
                              )}
                              <Button
                                className="text-primary mt-0.5 w-full justify-start text-start text-sm"
                                type="button"
                                asChild
                                variant="ghost"
                                // disabled={isFetchingClients}
                              >
                                <Link
                                  href={`${group.newPath}${searchUser ? `?clientName=${searchUser}` : ""}`}
                                >
                                  <>Add new {group.newLabel}</>
                                </Link>
                              </Button>
                            </ComboboxGroup>
                          ))}
                        </ComboboxContent>
                      </Combobox>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-4 rounded-md border p-4">
              <FormField
                control={form.control}
                name="billing.payers"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel aria-required>Payers</FormLabel>
                    <Combobox
                      type="multiple"
                      value={field.value?.map((v) => v?.contactId || v?.email || "")}
                      onValueChange={(newVal) => {
                        const selected = [...clients, ...firmUsers].filter((u) =>
                          newVal.includes(u?.contactId || u?.email || ""),
                        );
                        field.onChange(selected);
                      }}
                    >
                      <FormControl>
                        <ComboboxTagsInput
                          placeholder={
                            userGroups.some((o) => o.loading) ? "Loading..." : "Select users"
                          }
                          disabled={field.disabled}
                          error={fieldState.invalid}
                          autoComplete="none"
                        >
                          {field.value && field.value?.length > 0 && (
                            <>
                              {field.value?.map((value) => {
                                return (
                                  <ComboboxTag
                                    key={value?.contactId || value?.email}
                                    value={value?.contactId || value?.email || ""}
                                  >
                                    {
                                      [...clients, ...firmUsers].find(
                                        (option) =>
                                          (option.contactId || option.email || "") ===
                                          (value?.contactId || option.email || ""),
                                      )?.name
                                    }
                                  </ComboboxTag>
                                );
                              })}
                            </>
                          )}
                        </ComboboxTagsInput>
                      </FormControl>
                      <ComboboxContent>
                        <ComboboxGroup className="mb-4" heading="Clients">
                          {isLoadingClients ? (
                            <ComboboxLoading />
                          ) : (
                            <>
                              <ComboboxEmpty>No results.</ComboboxEmpty>
                              {clients?.map((option) => (
                                <ComboboxItem
                                  key={option?.contactId || option.email || ""}
                                  value={option?.contactId || option.email || ""}
                                >
                                  {option?.name || ""}
                                </ComboboxItem>
                              ))}
                            </>
                          )}
                          <Button
                            className="text-primary mt-0.5 w-full justify-start text-start text-sm"
                            type="button"
                            asChild
                            variant="ghost"
                            // disabled={isFetchingClients}
                          >
                            <Link
                              href={`/clients/new${searchUser ? `?clientName=${searchUser}` : ""}`}
                            >
                              Add new client
                            </Link>
                          </Button>
                        </ComboboxGroup>
                      </ComboboxContent>
                    </Combobox>
                    <FormMessage />
                    {/* <FormDescription>
                      
                    </FormDescription> */}
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="billing.sendInvoiceToAll"
              render={({ field }) => (
                <FormItem className="rounded-md border p-4">
                  <div className="flex flex-row items-start gap-2">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-2">
                      <FormLabel className="space-y-1 leading-none">
                        Send invoice to all
                      </FormLabel>
                      <FormDescription>
                        If this is checked, the invoice will be sent to all case participants.
                      </FormDescription>
                    </div>
                  </div>

                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}
      </div>
    </div>
  );
}
