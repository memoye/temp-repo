"use client";

import type { ControllerProps, FieldPath, FieldValues } from "react-hook-form";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLoading,
  ComboboxTag,
  ComboboxTagsInput,
} from "../combobox";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "../form";

export interface MultiSelectOption {
  label: string;
  value: string;
  [key: string]: any;
}

export interface MultiSelectFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TOption extends MultiSelectOption = MultiSelectOption,
> extends Omit<ControllerProps<TFieldValues, TName>, "render"> {
  label?: string;
  required?: boolean;
  options: TOption[];
  isLoading?: boolean;
  placeholder?: string;
  loadingText?: string;
  emptyText?: string;

  // Flexible value extraction and transformation
  getOptionValue?: (option: TOption) => string;
  getOptionLabel?: (option: TOption) => string;
  getFieldValues?: (fieldValue: TFieldValues[TName]) => string[];
  transformOnChange?: (selectedValues: string[], options: TOption[]) => any;

  // Custom rendering
  renderTag?: (value: any, option: TOption | undefined) => React.ReactNode;
  renderOption?: (option: TOption) => React.ReactNode;
}

export function MultiSelectField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TOption extends MultiSelectOption = MultiSelectOption,
>({
  required,
  label,
  options = [],
  isLoading = false,
  placeholder = "Search...",
  loadingText = "Loading...",
  emptyText = "No results.",

  // Value extraction functions
  getOptionValue = (option) => option.value,
  getOptionLabel = (option) => option.label,
  getFieldValues,
  transformOnChange,

  // Custom rendering
  renderTag,
  renderOption,

  ...props
}: MultiSelectFieldProps<TFieldValues, TName, TOption>) {
  // Default value extraction from field value
  const extractValues = (fieldValue: TFieldValues[TName]): string[] => {
    if (getFieldValues) {
      return getFieldValues(fieldValue);
    }

    if (!fieldValue) return [];

    if (Array.isArray(fieldValue)) {
      return fieldValue.map((item: any) => {
        if (typeof item === "string" || typeof item === "number") {
          return String(item);
        }
        // Try common property names
        return item?.value || item?.id || item?.userId || item?.contactId || String(item);
      });
    }

    return [];
  };

  // Default onChange transformation
  const handleValueChange = (selectedValues: string[]) => {
    if (transformOnChange) {
      return transformOnChange(selectedValues, options);
    }

    // Default: return array of matching options
    return options.filter((option) => selectedValues.includes(getOptionValue(option)));
  };

  // Default tag rendering
  const defaultRenderTag = (value: any, option: TOption | undefined) => {
    if (typeof value === "string" || typeof value === "number") {
      return option ? getOptionLabel(option) : String(value);
    }

    // Handle object values - try common label properties
    return value?.label || value?.name || getOptionLabel(value) || String(value);
  };

  // Default option rendering
  const defaultRenderOption = (option: TOption) => getOptionLabel(option);

  return (
    <FormField
      control={props.control}
      name={props.name}
      defaultValue={props.defaultValue}
      disabled={props.disabled}
      render={({ field, fieldState }) => (
        <FormItem className="flex-1">
          {label && <FormLabel aria-required={required}>{label}</FormLabel>}

          <Combobox
            type="multiple"
            value={extractValues(field.value)}
            onValueChange={(selectedValues) => {
              const transformedValue = handleValueChange(selectedValues);
              field.onChange(transformedValue);
            }}
          >
            <FormControl>
              <ComboboxTagsInput
                placeholder={isLoading ? loadingText : placeholder}
                disabled={props.disabled || isLoading}
                error={fieldState.invalid}
                autoComplete="none"
              >
                {field.value && Array.isArray(field.value) && field.value.length > 0 && (
                  <>
                    {field.value.map((value: any, index: number) => {
                      const tagValue =
                        typeof value === "string" || typeof value === "number"
                          ? String(value)
                          : getOptionValue(value);

                      const matchingOption = options.find(
                        (option) => getOptionValue(option) === tagValue,
                      );

                      return (
                        <ComboboxTag key={`${tagValue}-${index}`} value={tagValue}>
                          {renderTag
                            ? renderTag(value, matchingOption)
                            : defaultRenderTag(value, matchingOption)}{" "}
                        </ComboboxTag>
                      );
                    })}
                  </>
                )}
              </ComboboxTagsInput>
            </FormControl>

            <ComboboxContent>
              <ComboboxGroup>
                {isLoading ? (
                  <ComboboxLoading />
                ) : (
                  <>
                    <ComboboxEmpty>{emptyText}</ComboboxEmpty>
                    {options.map((option) => (
                      <ComboboxItem
                        key={getOptionValue(option)}
                        value={getOptionValue(option)}
                      >
                        {
                          (renderOption
                            ? renderOption(option)
                            : defaultRenderOption(option)) as any
                        }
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
  );
}

// import { ControllerProps, FieldPath, FieldValues } from "react-hook-form";
// import {
//   Combobox,
//   ComboboxContent,
//   ComboboxEmpty,
//   ComboboxGroup,
//   ComboboxItem,
//   ComboboxLoading,
//   ComboboxTag,
//   ComboboxTagsInput,
// } from "../combobox";
// import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "../form";

// export function MultiSelectField<
//   TFieldValues extends FieldValues = FieldValues,
//   TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
//   TOption = { label: string; value: string },
// >({
//   required,
//   label,
//   onChange,
//   options,
//   getValues,
//   isLoading,
//   placeholder = "",
//   loadingText = "Loading...",
//   renderSelected,
//   valueKey,
//   ...props
// }: Omit<ControllerProps<TFieldValues, TName>, "render"> & {
//   label?: string;
//   required?: boolean;
//   options: TOption[];
//   isLoading?: boolean;
//   placeholder?: string;
//   loadingText?: string;
//   renderSelected?: () => React.ReactNode;
//   /**
//    *  For getting the primitives for the selected values
//    */
//   valueKey: string;
//   /**
//    *  Get unique primitives from the value array.
//    */
//   getValues?: (value: TFieldValues[TName]) => string[];
//   onChange?: (value: string[]) => void;
// }) {
//   return (
//     <FormField
//       control={props.control}
//       name={props.name}
//       defaultValue={props.defaultValue}
//       render={({ field, fieldState }) => (
//         <FormItem className="flex-1">
//           {label && <FormLabel aria-required={required}>{label}</FormLabel>}
//           <Combobox
//             type="multiple"
//             value={getValues ? field.value?.map(getValues) : field.value}
//             onValueChange={onChange}
//           >
//             <FormControl>
//               <ComboboxTagsInput
//                 placeholder={isLoading ? loadingText : placeholder}
//                 disabled={props.disabled}
//                 error={fieldState.invalid}
//                 autoComplete="none"
//               >
//                 {field.value && field.value?.length > 0 && options?.length && (
//                   <>
//                     {(field.value as TFieldValues[TName])?.map((value: any) => {
//                       if (typeof value === "string" || typeof value === "number") {
//                         return (
//                           <ComboboxTag value={String(value)}>
//                             {options?.find((option) => option[valueKey] === value)?.label}
//                           </ComboboxTag>
//                         );
//                       }

//                       return (
//                         <ComboboxTag value={value[valueKey] || ""}>
//                           {
//                             options?.find((option) => option[valueKey] === value?.contactId)
//                               ?.name
//                           }
//                         </ComboboxTag>
//                       );
//                     })}
//                   </>
//                 )}
//               </ComboboxTagsInput>
//             </FormControl>
//             <ComboboxContent>
//               <ComboboxGroup>
//                 {isLoadingFirmUsers ? (
//                   <ComboboxLoading />
//                 ) : (
//                   <>
//                     <ComboboxEmpty>No results.</ComboboxEmpty>
//                     {firmUsers?.map((user) => (
//                       <ComboboxItem key={user?.contactId} value={user?.contactId || ""}>
//                         {user?.name || "hello"}
//                       </ComboboxItem>
//                     ))}
//                   </>
//                 )}
//               </ComboboxGroup>
//             </ComboboxContent>
//           </Combobox>
//           <FormMessage />
//         </FormItem>
//       )}
//     />
//   );
// }
