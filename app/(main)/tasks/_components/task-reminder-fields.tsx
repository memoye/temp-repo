import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { NumberInput } from "@/components/ui/number-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskReminderTypes, TimeUnits } from "@/lib/enum-values";
import { taskReminderTypeOptions, timeUnitOptions } from "@/lib/input-fields-options";
import { BellDotIcon, BellIcon, MailIcon, PlusIcon, XIcon } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

export function TaskReminderFields({ name }: { name: string }) {
  const form = useFormContext();
  const fieldArray = useFieldArray({ control: form.control, name });

  const addReminder = () => {
    fieldArray.append({
      id: fieldArray.fields.length + 1,
      reminderType: TaskReminderTypes.Email,
      timeUnit: TimeUnits.Hours,
      duration: 1,
    });
  };

  const removeReminder = (index: number) => {
    fieldArray.remove(index);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {fieldArray.fields.map((field, index) => (
          <div
            key={field.id}
            className="bg-accent relative flex items-start gap-4 rounded-lg border px-4 pt-6 pb-4 transition-colors"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => removeReminder(index)}
              className="bg-destructive! absolute top-2 right-2 size-4 text-white!"
            >
              <XIcon className="size-3" />
            </Button>
            <div className="grid flex-1 gap-4">
              <div className="flex items-start gap-2">
                <FormField
                  control={form.control}
                  name={`${name}.${index}.reminderType`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel htmlFor="reminder-type" aria-required>
                        Notification Type
                      </FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(Number(value));
                        }}
                        defaultValue={String(field.value || "")}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full" id="reminder-type">
                            <SelectValue placeholder="Select notification type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {taskReminderTypeOptions.map((t) => (
                            <SelectItem key={t.value} value={String(t.value)}>
                              {{
                                [TaskReminderTypes.Email]: <MailIcon className="size-4" />,
                                [TaskReminderTypes.Push]: <BellDotIcon className="size-4" />,
                              }[Number(t.value)] || ""}
                              {t.label}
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
                  name={`${name}.${index}.timeUnit`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel htmlFor="time-unit" aria-required>
                        Time Unit
                      </FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(Number(value));
                        }}
                        defaultValue={String(field.value || "")}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full" id="time-unit">
                            <SelectValue placeholder="Select time unit" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {timeUnitOptions.map((t) => (
                            <SelectItem key={t.value} value={String(t.value)}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name={`${name}.${index}.duration`}
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel aria-required>Duration</FormLabel>
                    <FormControl>
                      <NumberInput
                        aria-invalid={fieldState.invalid}
                        inputMode="numeric"
                        min={1}
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(Number(value || 1));
                        }}
                        placeholder="Enter duration"
                      />
                    </FormControl>
                    {fieldState.invalid && <FormMessage />}
                  </FormItem>
                )}
              />
            </div>
          </div>
        ))}

        <div className="border-secondary bg-secondary flex items-center justify-between rounded-lg border p-4">
          <div className="text-primary flex items-center gap-2">
            <BellIcon className="h-4 w-4" />
            <span className="text-sm font-medium">
              {fieldArray.fields.length} reminder
              {fieldArray.fields.length === 1 ? "" : "s"} configured
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addReminder}
              className="flex items-center gap-2"
            >
              <PlusIcon className="h-4 w-4" />
              Add
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
