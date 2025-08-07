"use client";

import { useFormContext } from "react-hook-form";
import { format, isAfter, isBefore } from "date-fns";
import { cn, validateFolderName } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Combobox as _Combobox } from "@/components/ui/_combobox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CaseFormStepsValues, CaseFormValues } from "@/types/cases";
import { CalendarIcon, LoaderIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoading,
} from "@/components/ui/combobox";
import { useCountriesLookup } from "@/hooks/lookups/use-countries-lookup";
import { useFirmDetails } from "@/hooks/use-firm-details";
import {
  useCaseCourts,
  useCaseLocations,
  useCaseLookups,
} from "@/hooks/lookups/use-case-lookups";
import { useFirmUsers } from "@/hooks/use-firm-users";
import { MultiSelectField } from "@/components/ui/combobox/multiselect-field";
import { usePracticeAreasLookup } from "@/hooks/lookups/use-practice-areas-lookup";
import { useFirmClients } from "@/hooks/use-firm-clients";
import Link from "next/link";
import { useState } from "react";
import { useDebounceValue } from "@/hooks/use-debounce-value";
import { RegularEditor } from "@/components/editor/regular/regular-editor";
import { Label } from "@/components/ui/label";
import { useDocumentCategories } from "@/hooks/lookups/use-document-categories";
import { Textarea } from "@/components/ui/textarea";

const today = new Date().setHours(0, 0, 0, 0);

export function GeneralInfoStep({ className }: { className?: string }) {
  const { control, ...form } = useFormContext<CaseFormStepsValues>();

  const [searchClient, setSearchClient] = useState("");
  const debouncedClientSearch = useDebounceValue(searchClient, 500);
  const { firmDetails } = useFirmDetails();

  const { countries } = useCountriesLookup();
  const stateLabel =
    firmDetails?.country.stateLabel ||
    countries?.find((c) => c.code === firmDetails?.country.code)?.stateLabel ||
    "State";
  const { locations, isLoadingLocations } = useCaseLocations();
  const { courts, isLoadingCourts } = useCaseCourts(
    String(form.watch("generalInfo.state")?.id || ""),
  );
  const { firmUsers, isLoadingFirmUsers } = useFirmUsers({ PageSize: 1000 });
  const { practiceAreas, isLoadingPracticeAreas } = usePracticeAreasLookup();
  const { clients, isLoadingClients, isFetchingClients } = useFirmClients({
    Keyword: debouncedClientSearch,
    PageSize: 1000,
  });
  const { docCats, isLoadingDocCats } = useDocumentCategories();

  return (
    <div className={className}>
      <FormField
        control={control}
        name="generalInfo.name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Case Title</FormLabel>
            <FormControl>
              <Input placeholder="Smith v. Jones" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid items-start gap-x-6 gap-y-4 @2xl/page:grid-cols-2 [&_input]:bg-transparent">
        <FormField
          control={control}
          name="generalInfo.client"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel aria-required>Client</FormLabel>
              <Combobox
                type="single"
                value={String(field.value?.contactId || "")}
                onValueChange={(value) => {
                  const selectedVal = clients?.find(
                    (c) => String(c.contactId) === String(value),
                  );
                  field.onChange(selectedVal);
                }}
              >
                <FormControl>
                  <ComboboxInput
                    // disabled={isPending}
                    autoComplete="none"
                    className={cn(field.value?.contactId && "placeholder:text-foreground")}
                    placeholder={
                      isLoadingClients
                        ? "Loading..."
                        : field.value?.contactId
                          ? clients?.find((c) => String(c.contactId) === field.value.contactId)
                              ?.name
                          : "Select client"
                    }
                    error={fieldState.invalid}
                    onInput={(e) => setSearchClient(e.currentTarget.value)}
                  />
                </FormControl>
                <ComboboxContent>
                  <ComboboxGroup>
                    {isLoadingClients ? (
                      <ComboboxLoading />
                    ) : (
                      <>
                        <ComboboxEmpty>No results.</ComboboxEmpty>
                        {isFetchingClients && <ComboboxLoading />}
                        {clients?.map((c) => (
                          <ComboboxItem key={c.contactId} value={c.contactId || ""}>
                            {c.name}
                          </ComboboxItem>
                        ))}
                      </>
                    )}
                  </ComboboxGroup>
                  <Button
                    className="mt-0.5 w-full text-sm text-primary"
                    type="button"
                    asChild
                    variant="ghost"
                    disabled={isFetchingClients}
                  >
                    <Link
                      href={`/clients/new${searchClient ? `?clientName=${searchClient}` : ""}`}
                    >
                      <>
                        Create{" "}
                        {searchClient ? (
                          <span className="font-semibold">{searchClient}</span>
                        ) : (
                          ""
                        )}
                      </>
                    </Link>
                  </Button>
                </ComboboxContent>
              </Combobox>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="generalInfo.fileNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>File Number</FormLabel>
              <FormControl>
                <Input placeholder="Enter file number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="generalInfo.state"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel aria-required>{stateLabel}</FormLabel>
              <Combobox
                type="single"
                value={String(field.value?.id || "")}
                onValueChange={(value) => {
                  const selectedVal = locations?.find((s) => String(s.id) === String(value));
                  field.onChange(selectedVal);
                  form.resetField("generalInfo.courtId");
                }}
              >
                <FormControl>
                  <ComboboxInput
                    // disabled={isPending}
                    autoComplete={"none"}
                    className={cn(field.value?.id && "placeholder:text-foreground")}
                    placeholder={
                      isLoadingLocations
                        ? "Loading..."
                        : field.value?.id
                          ? locations?.find((s) => String(s.id) === String(field.value?.id))
                              ?.name
                          : "Select state"
                    }
                    error={fieldState.invalid}
                  />
                </FormControl>
                <ComboboxContent>
                  <ComboboxGroup>
                    {isLoadingLocations ? (
                      <ComboboxLoading />
                    ) : (
                      <>
                        <ComboboxEmpty>No results.</ComboboxEmpty>
                        {locations?.map((state) => (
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

        <FormField
          key={form.watch("generalInfo.state")?.id}
          control={control}
          name="generalInfo.courtId"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel aria-required>Court</FormLabel>
              <Combobox
                type="single"
                value={String(field.value || "")}
                onValueChange={(value) => {
                  field.onChange(Number(value));
                }}
              >
                <FormControl>
                  <ComboboxInput
                    // disabled={isPending}
                    key={field.value}
                    autoComplete={"none"}
                    className={cn(field.value && "placeholder:text-foreground")}
                    placeholder={
                      isLoadingCourts
                        ? "Loading..."
                        : field.value
                          ? courts?.find((court) => String(court.id) === String(field.value))
                              ?.name
                          : "Select court"
                    }
                    error={fieldState.invalid}
                  />
                </FormControl>
                <ComboboxContent>
                  <ComboboxGroup>
                    {isLoadingCourts ? (
                      <ComboboxLoading />
                    ) : (
                      <>
                        <ComboboxEmpty className="mx-auto max-w-[200px]">
                          No results. Please ensure that "{stateLabel}" is selected
                        </ComboboxEmpty>
                        {courts?.map((court) => (
                          <ComboboxItem key={court.id} value={court.id}>
                            {court.name}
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

        <FormField
          control={control}
          name="generalInfo.originatingLawyer"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel aria-required>Originating Solicitor </FormLabel>
              <Combobox
                type="single"
                value={String(field.value?.contactId || "")}
                onValueChange={(value) => {
                  const val = firmUsers?.find((s) => String(s.contactId) === String(value));
                  field.onChange({ ...val, relationship: "Originating Solicitor" });
                }}
              >
                <FormControl>
                  <ComboboxInput
                    autoComplete={"none"}
                    className={cn(field.value?.contactId && "placeholder:text-foreground")}
                    placeholder={
                      isLoadingFirmUsers
                        ? "Loading..."
                        : field.value?.contactId
                          ? firmUsers?.find(
                              (user) =>
                                String(user?.contactId) === String(field.value?.contactId),
                            )?.name
                          : "Select originating solicitor"
                    }
                    error={fieldState.invalid}
                    // onInput={(e) => console.log(e.currentTarget.value)} // use this to trigger server search
                  />
                </FormControl>
                <ComboboxContent>
                  <ComboboxGroup>
                    {isLoadingCourts ? (
                      <ComboboxLoading />
                    ) : (
                      <>
                        <ComboboxEmpty className="mx-auto max-w-[200px]">
                          No results.
                        </ComboboxEmpty>
                        {firmUsers?.map((user) => (
                          <ComboboxItem key={user.contactId} value={user.contactId || ""}>
                            {user.name}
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

        <MultiSelectField
          control={control}
          name="generalInfo.responsibleLawyers"
          label="Responsible Solicitors"
          required
          options={firmUsers.map((user) => ({
            label: user.name,
            value: user.contactId || "",
            ...user,
          }))}
          getOptionValue={(option) => option.contactId || ""}
          getOptionLabel={(option) => option.label}
          getFieldValues={(fieldValue) =>
            (fieldValue as { contactId: string }[])?.map((user) => user?.contactId || "") || []
          }
          transformOnChange={(selectedValues, options) => {
            return options
              .filter((option) => selectedValues.includes(option.value))
              .map(({ label: _label, value: _value, ...option }) => ({
                ...option,
                relationship: "Responsible Solicitor",
              }));
          }}
          isLoading={false}
          placeholder="Select responsible solicitors"
        />

        <FormField
          control={control}
          name="generalInfo.practiceArea"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel aria-required htmlFor="practiceArea">
                Practice Area
              </FormLabel>
              <Select
                onValueChange={(value) => {
                  const selected = practiceAreas?.find(
                    (pa) => String(pa.id) === String(value),
                  );
                  field.onChange(selected);
                }}
                defaultValue={String(field.value.id || "")}
                value={String(field.value.id || "")}
              >
                <FormControl>
                  <SelectTrigger className="w-full" id="practiceArea">
                    <SelectValue placeholder="Select firm size" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {isLoadingPracticeAreas ? (
                    <div className="grid min-h-[80px] w-full place-items-center">
                      <LoaderIcon className="animate-spin text-accent-foreground" />
                    </div>
                  ) : (
                    <>
                      {practiceAreas?.map((pa) => (
                        <SelectItem key={pa.id} value={String(pa.id)}>
                          {pa.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="generalInfo.openDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Start Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "h-10 w-full min-w-[200px] border pl-3 text-left font-normal dark:bg-input/30",
                        fieldState.invalid ? "border-destructive" : "border-input",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={field.value || undefined}
                    onSelect={field.onChange}
                    // disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                    captionLayout="dropdown"
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="generalInfo.closedDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col">
              <FormLabel>End Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "h-10 w-full min-w-[200px] border pl-3 text-left font-normal dark:bg-input/30",
                        fieldState.invalid ? "border-destructive" : "border-input",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={field.value || undefined}
                    onSelect={field.onChange}
                    disabled={(date) => {
                      const startDate = form.watch("generalInfo.openDate");

                      return Boolean(
                        // Can't be before start date if it exists
                        startDate && isBefore(date, startDate),
                      );
                    }}
                    captionLayout="dropdown"
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="generalInfo.nextCourtDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Next Hearing</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "h-10 w-full min-w-[200px] border pl-3 text-left font-normal dark:bg-input/30",
                        fieldState.invalid ? "border-destructive" : "border-input",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={field.value || undefined}
                    onSelect={field.onChange}
                    disabled={(date) => {
                      const startDate = form.watch("generalInfo.openDate");
                      const endDate = form.watch("generalInfo.closedDate");
                      return (
                        // Can't be before start date if it exists
                        (startDate && isBefore(date, startDate)) ||
                        // Can't be after end date if it exists
                        (endDate && isAfter(date, endDate)) ||
                        // Can't be before today
                        isBefore(date, today)
                      );
                    }}
                    captionLayout="dropdown"
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name="generalInfo.description"
        render={({ field }) => (
          <FormItem className="">
            <FormLabel aria-required>Description</FormLabel>
            <FormControl>
              <Textarea {...field} className="resize-none" rows={5} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div>
        <Label className="mb-4 inline-block text-base font-bold">Document Folder</Label>

        <div className="grid items-start gap-x-6 gap-y-4 @2xl/page:grid-cols-2 [&_input]:bg-transparent">
          <FormField
            control={control}
            name="generalInfo.documentFolder.categoryId"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel aria-required htmlFor="documentFolder.categoryId">
                  Category
                </FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(value ? Number(value) : "")}
                  defaultValue={String(field.value || "")}
                  value={String(field.value || "")}
                >
                  <FormControl>
                    <SelectTrigger className="w-full" id="documentFolder.categoryId">
                      <SelectValue placeholder="Select folder category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="max-h-[500px]">
                    {isLoadingDocCats ? (
                      <div className="grid min-h-[80px] w-full place-items-center">
                        <LoaderIcon className="animate-spin text-accent-foreground" />
                      </div>
                    ) : (
                      docCats?.map((pa) => (
                        <SelectItem key={pa.id} value={String(pa.id)}>
                          {pa.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="generalInfo.documentFolder.name"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel aria-required>Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="case-folder-01"
                    {...field}
                    onChange={(event) => {
                      field.onChange(validateFolderName(event.target.value));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
