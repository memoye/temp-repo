"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup } from "@/components/ui/radio-group";
import { useCaseLookups } from "@/hooks/lookups/use-case-lookups";
// import { PermissionUserTypes } from "@/lib/enum-values";
import { CaseFormValues } from "@/types/cases";
import { RadioGroupItem } from "@radix-ui/react-radio-group";
import { useFormContext } from "react-hook-form";

export function PermissionsStep() {
  const form = useFormContext<CaseFormValues>();

  const { data: clData, isLoading: isLoadingCl } = useCaseLookups();
  const permissionTypes = clData?.permissionTypes || [];

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="permissions.permission.type"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel aria-required className="mb-6 inline-block text-base">
              Firm users with access
            </FormLabel>
            <FormControl className="mb-3">
              <RadioGroup
                onValueChange={(value) => {
                  form.setValue("permissions.permission.permissions", []);
                  field.onChange(Number(value));
                }}
                // defaultValue={field.value}
                value={String(field.value || "")}
                className="flex flex-col space-y-2"
              >
                {permissionTypes?.map(({ name, id }) => (
                  <FormItem key={id} className="flex items-center space-y-0 space-x-3">
                    <FormControl>
                      <RadioGroupItem value={String(id || "")} />
                    </FormControl>
                    <FormLabel className="text-foreground-light text-base font-medium">
                      {name || "--"}
                    </FormLabel>
                  </FormItem>
                ))}
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
