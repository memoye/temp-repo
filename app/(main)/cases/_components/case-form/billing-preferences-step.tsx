import { Checkbox } from "@/components/ui/checkbox";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { CaseFormValues } from "@/types/cases";
import { useFormContext } from "react-hook-form";

export function BillingPreferencesStep() {
  const form = useFormContext<CaseFormValues>();

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="billing.isBillable"
        render={({ field }) => (
          <FormItem
            className={cn(
              "flex items-center space-y-0 space-x-3 py-px font-medium",
              field.value ? "text-foreground" : "text-foreground-light",
            )}
          >
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel className="text-base font-medium">This case is billable</FormLabel>
            </div>
          </FormItem>
        )}
      />
    </div>
  );
}
