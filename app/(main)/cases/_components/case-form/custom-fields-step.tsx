"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxTag,
  ComboboxTagsInput,
} from "@/components/ui/combobox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Calendar as CalendarIcon, Edit, X } from "lucide-react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CaseFormStepsValues } from "@/types/cases";
import { useState, useEffect } from "react";
import { CaseCustomFieldTypes } from "@/lib/enum-values";
import * as z from "zod";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";

type CaseCustomFieldType = (typeof CaseCustomFieldTypes)[keyof typeof CaseCustomFieldTypes];

// Validation schemas
const urlSchema = z.string().url({ message: "Please enter a valid URL" });
const emailSchema = z.string().email({ message: "Please enter a valid email" });
const numberSchema = z.number().or(z.string().regex(/^\d+$/).transform(Number));

const fieldTypeOptions = [
  { value: CaseCustomFieldTypes.Text, label: "Text" },
  { value: CaseCustomFieldTypes.Number, label: "Number" },
  { value: CaseCustomFieldTypes.Boolean, label: "Checkbox" },
  { value: CaseCustomFieldTypes.SingleSelect, label: "Dropdown" },
  { value: CaseCustomFieldTypes.MultiSelect, label: "Multi-select" },
  { value: CaseCustomFieldTypes.Radio, label: "Radio Buttons" },
  { value: CaseCustomFieldTypes.Link, label: "Link/URL" },
  { value: CaseCustomFieldTypes.Date, label: "Date" },
];

const getFieldTypeLabel = (type: CaseCustomFieldType) => {
  return fieldTypeOptions.find((opt) => opt.value === type)?.label || "Unknown";
};

interface CustomFieldOption {
  id: number;
  name: string;
  value: string;
  description: string;
}

interface CustomField {
  id: number;
  name: string;
  description: string;
  value: any;
  fieldType: CaseCustomFieldType;
  options: CustomFieldOption[] | null;
  required?: boolean;
}

function FieldConfigDialog({
  open,
  onOpenChange,
  onSave,
  initialField,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (field: CustomField) => void;
  initialField?: CustomField;
}) {
  const [fieldConfig, setFieldConfig] = useState<CustomField>({
    id: Date.now(),
    name: "",
    description: "",
    value: "",
    fieldType: CaseCustomFieldTypes.Text,
    options: null,
    required: false,
  });

  const [options, setOptions] = useState<CustomFieldOption[]>([]);

  useEffect(() => {
    if (initialField) {
      setFieldConfig(initialField);
      setOptions(initialField.options || []);
    } else {
      setFieldConfig({
        id: Date.now(),
        name: "",
        description: "",
        value: "",
        fieldType: CaseCustomFieldTypes.Text,
        options: null,
        required: false,
      });
      setOptions([]);
    }
  }, [initialField, open]);

  const needsOptions = [
    CaseCustomFieldTypes.SingleSelect,
    CaseCustomFieldTypes.MultiSelect,
    CaseCustomFieldTypes.Radio,
  ].includes(fieldConfig.fieldType as any);

  const addOption = () => {
    const newOption: CustomFieldOption = {
      id: Date.now() + Math.random(),
      name: "",
      value: "",
      description: "",
    };
    setOptions([...options, newOption]);
  };

  const updateOption = (index: number, updates: Partial<CustomFieldOption>) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], ...updates };
    setOptions(newOptions);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const fieldToSave: CustomField = {
      ...fieldConfig,
      options: needsOptions && options.length > 0 ? options : null,
    };
    onSave(fieldToSave);
    onOpenChange(false);
  };

  const isValid =
    fieldConfig.name.trim() !== "" &&
    (!needsOptions || options.length > 0) &&
    options.every((opt) => opt.name.trim() !== "" && opt.value.trim() !== "");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialField ? "Edit Custom Field" : "Create Custom Field"}
          </DialogTitle>
          <DialogDescription>
            Configure the properties for your custom field.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label>Field Type</Label>
          <Select
            value={String(fieldConfig.fieldType)}
            onValueChange={(value) => {
              const newFieldType = Number(value) as CaseCustomFieldType;
              setFieldConfig({ ...fieldConfig, fieldType: newFieldType });
              if (
                ![
                  CaseCustomFieldTypes.SingleSelect,
                  CaseCustomFieldTypes.MultiSelect,
                  CaseCustomFieldTypes.Radio,
                ].includes(newFieldType as any)
              ) {
                setOptions([]);
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select field type" />
            </SelectTrigger>
            <SelectContent>
              {fieldTypeOptions.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Field Name</Label>
            <Input
              placeholder="Enter field name"
              value={fieldConfig.name}
              onChange={(e) => setFieldConfig({ ...fieldConfig, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Enter field description (optional)"
              value={fieldConfig.description}
              onChange={(e) => setFieldConfig({ ...fieldConfig, description: e.target.value })}
              rows={3}
              className="resize-none"
            />
          </div>

          {needsOptions && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Options</Label>
                <Button type="button" variant="outline" size="sm" onClick={addOption}>
                  <Plus className="mr-1 size-4" />
                  Add Option
                </Button>
              </div>

              {options.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed p-4 text-center text-sm text-muted-foreground">
                  No options added. Click "Add Option" to create options.
                </div>
              ) : (
                <div className="space-y-3">
                  {options.map((option, index) => (
                    <div key={option.id} className="rounded-lg border p-3">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Option {index + 1}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOption(index)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Display name</Label>
                            <Input
                              placeholder="Display name"
                              value={option.name}
                              onChange={(e) => updateOption(index, { name: e.target.value })}
                            />
                            {option.name.trim() === "" && (
                              <p className="text-xs text-destructive">Name is required</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label>Value</Label>
                            <Input
                              placeholder="Value"
                              value={option.value}
                              onChange={(e) => updateOption(index, { value: e.target.value })}
                            />
                            {option.value.trim() === "" && (
                              <p className="text-xs text-destructive">Value is required</p>
                            )}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Description (optional)</Label>
                          <Input
                            placeholder="Description"
                            value={option.description}
                            onChange={(e) =>
                              updateOption(index, { description: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isValid}>
            {initialField ? "Update Field" : "Create Field"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CustomFieldRenderer({
  field,
  index,
  onEdit,
  onRemove,
}: {
  field: CustomField;
  index: number;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const form = useFormContext<CaseFormStepsValues>();

  const validateField = (value: any) => {
    if (field.required && !value) {
      return "This field is required";
    }

    try {
      switch (field.fieldType) {
        case CaseCustomFieldTypes.Link:
          if (value) urlSchema.parse(value);
          break;
        case CaseCustomFieldTypes.Number:
          if (value) numberSchema.parse(value);
          break;
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        return error.errors[0].message;
      }
      return "Invalid value";
    }
  };

  const renderFieldInput = () => {
    switch (field.fieldType) {
      case CaseCustomFieldTypes.Text:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            rules={{ validate: validateField }}
            render={({ field: inputField }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder={field.required ? "Required field" : "Enter text"}
                    {...inputField}
                    value={inputField.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.Number:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            render={({ field, fieldState }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <NumberInput
                    aria-invalid={fieldState.invalid}
                    inputMode="numeric"
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(Number(value || 0));
                    }}
                    autoFocus
                    // allowNegative={false}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.Boolean:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            render={({ field: inputField }) => (
              <FormItem className="flex flex-row items-start space-y-0 space-x-3">
                <FormControl>
                  <Checkbox
                    checked={inputField.value || false}
                    onCheckedChange={inputField.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="cursor-pointer">
                    {field.name}
                    {field.required && <span className="text-destructive"> *</span>}
                  </FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.SingleSelect:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            rules={{ validate: validateField }}
            render={({ field: inputField }) => (
              <FormItem>
                <Select onValueChange={inputField.onChange} value={inputField.value || ""}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          field.required ? "Select an option (required)" : "Select an option"
                        }
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option.id} value={option.value}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.MultiSelect:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            rules={{
              validate: (value) => {
                if (field.required && (!Array.isArray(value) || value.length === 0)) {
                  return "At least one option is required";
                }
                return true;
              },
            }}
            render={({ field: inputField }) => (
              <FormItem>
                <Combobox
                  type="multiple"
                  value={Array.isArray(inputField.value) ? inputField.value : []}
                  onValueChange={inputField.onChange}
                >
                  <FormControl>
                    <ComboboxTagsInput
                      placeholder={
                        field.required ? "Select options (required)" : "Select options"
                      }
                    >
                      {(Array.isArray(inputField.value) ? inputField.value : []).map(
                        (value: string) => (
                          <ComboboxTag key={value} value={value}>
                            {field.options?.find((opt) => opt.value === value)?.name || value}
                          </ComboboxTag>
                        ),
                      )}
                    </ComboboxTagsInput>
                  </FormControl>
                  <ComboboxContent>
                    <ComboboxEmpty>No options found.</ComboboxEmpty>
                    <ComboboxGroup>
                      {field.options?.map((option) => (
                        <ComboboxItem key={option.id} value={option.value}>
                          {option.name}
                        </ComboboxItem>
                      ))}
                    </ComboboxGroup>
                  </ComboboxContent>
                </Combobox>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.Radio:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            rules={{ validate: validateField }}
            render={({ field: inputField }) => (
              <FormItem className="space-y-3">
                <FormControl>
                  <RadioGroup
                    onValueChange={inputField.onChange}
                    defaultValue={inputField.value}
                    className="flex flex-col"
                  >
                    {field.options?.map((option) => (
                      <FormItem className="flex flex-row items-center gap-3">
                        <FormControl>
                          <RadioGroupItem value={option.value} />
                        </FormControl>
                        <FormLabel className="font-normal">{option.name}</FormLabel>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.Link:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            rules={{ validate: validateField }}
            render={({ field: inputField }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="url"
                    placeholder={
                      field.required ? "https://example.com (required)" : "https://example.com"
                    }
                    {...inputField}
                    value={inputField.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case CaseCustomFieldTypes.Date:
        return (
          <FormField
            control={form.control}
            name={`customFields.customFields.${index}.value`}
            rules={{ validate: validateField }}
            render={({ field: inputField }) => (
              <FormItem className="flex flex-col">
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !inputField.value && "text-muted-foreground",
                        )}
                      >
                        {inputField.value ? (
                          format(new Date(inputField.value), "PPP")
                        ) : (
                          <span>
                            {field.required ? "Select a date (required)" : "Pick a date"}
                          </span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={inputField.value ? new Date(inputField.value) : undefined}
                      onSelect={(date) => inputField.onChange(date?.toISOString())}
                      disabled={(date) => date < new Date("1900-01-01")}
                      autoFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      default:
        return (
          <div className="text-sm text-muted-foreground">
            Unsupported field type: {field.fieldType}
          </div>
        );
    }
  };

  return (
    <div className="rounded-lg border p-4">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium">{field.name}</h3>
            <Badge variant="outline" className="text-xs">
              {getFieldTypeLabel(field.fieldType)}
            </Badge>
            {/* {field.required && (
              <Badge variant="destructive" className="text-xs">
                Required
              </Badge>
            )} */}
          </div>
          {field.description && (
            <p className="mt-1 text-sm text-muted-foreground">{field.description}</p>
          )}
        </div>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="h-8 w-8 p-0"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {renderFieldInput()}
    </div>
  );
}

export function CustomFieldsStep({ className }: { className?: string }) {
  const form = useFormContext<CaseFormStepsValues>();
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState<{
    field: CustomField;
    index: number;
  } | null>(null);

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "customFields.customFields",
  });

  const customFields = form.watch("customFields.customFields") || [];

  const handleSaveField = (fieldConfig: CustomField) => {
    if (editingField) {
      update(editingField.index, fieldConfig as any);
      setEditingField(null);
    } else {
      append(fieldConfig as any);
    }
    setConfigDialogOpen(false);
  };

  const handleEditField = (field: CustomField, index: number) => {
    setEditingField({ field, index });
    setConfigDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setConfigDialogOpen(false);
    setTimeout(() => setEditingField(null), 300);
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => setConfigDialogOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Field
        </Button>
      </div>

      {fields.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center">
          <div className="mb-4 rounded-full bg-muted p-3">
            <Plus className="h-6 w-6 text-muted-foreground" />
          </div>
          <h4 className="mb-1 text-sm font-medium">No custom fields</h4>
          <p className="text-sm text-muted-foreground">
            Add custom fields to capture additional information for this case
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setConfigDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Field
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {fields.map((field, index) => (
            <CustomFieldRenderer
              key={field.id}
              field={customFields[index] as any}
              index={index}
              onEdit={() => handleEditField(customFields[index] as any, index)}
              onRemove={() => remove(index)}
            />
          ))}
        </div>
      )}

      <FieldConfigDialog
        open={configDialogOpen}
        onOpenChange={handleCloseDialog}
        onSave={handleSaveField}
        initialField={editingField?.field}
      />
    </div>
  );
}
