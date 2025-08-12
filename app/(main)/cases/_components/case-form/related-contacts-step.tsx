"use client";

import React, { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import {
  Users,
  Eye,
  Scale,
  UserCheck,
  MoreHorizontal,
  Plus,
  Search,
  PhoneIcon,
  IdCardLanyardIcon,
  MailIcon,
  UserIcon,
  Trash2Icon,
} from "lucide-react";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CaseFormStepsValues } from "@/types/cases";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { useCountriesLookup } from "@/hooks/lookups/use-countries-lookup";
import { CountryCode } from "@/types/common";
import { cn } from "@/lib/utils";

const contactCategories = [
  {
    relationship: "Related Contacts",
    description: "Family members, friends, or other related individuals",
    icon: Users,
    color: "bg-blue-500",
  },
  {
    relationship: "Witnesses",
    description: "Individuals who witnessed relevant events",
    icon: Eye,
    color: "bg-green-500",
  },
  {
    relationship: "Opposing Parties",
    description: "Parties on the opposing side of the case",
    icon: Scale,
    color: "bg-red-500",
  },
  {
    relationship: "Expert Witnesses",
    description: "Professional experts providing testimony",
    icon: UserCheck,
    color: "bg-purple-500",
  },
  {
    relationship: "Other",
    description: "Additional contacts relevant to the case",
    icon: MoreHorizontal,
    color: "bg-gray-500",
  },
];

// Mock existing contacts for demonstration
const existingContacts = [
  {
    id: "1",
    name: "John Smith",
    email: "john.smith@email.com",
    phoneNumber: "555-0123",
    dialCode: "+1",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phoneNumber: "555-0124",
    dialCode: "+1",
  },
  {
    id: "3",
    name: "Dr. Michael Brown",
    email: "m.brown@expert.com",
    phoneNumber: "555-0125",
    dialCode: "+1",
  },
];

type TContact = CaseFormStepsValues["relatedContacts"]["relatedContacts"][number];
interface ContactCardProps {
  contact: TContact;
  index: number;
  onRemove: () => void;
  form: any;
}

function ContactCard({ contact, index, onRemove, form }: ContactCardProps) {
  const { countries, countryCodes, isLoadingCountries } = useCountriesLookup();

  const handleCountrySelect = (country: CountryCode) => {
    const currentCountry = countries?.find((c) => c.code === country);

    form.setValue(
      `relatedContacts.relatedContacts.${index}.dialCode`,
      currentCountry?.dialCode || "",
    );
  };

  return (
    <Card className="mb-4">
      <CardContent>
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            <FormField
              control={form.control}
              name={`relatedContacts.relatedContacts.${index}.name`}
              render={({ field, fieldState }) => (
                <FormItem className="flex flex-1 flex-row gap-2">
                  <FormLabel
                    className={cn(
                      "flex size-10 items-center justify-center rounded-md border border-input p-0 text-muted-foreground",
                      fieldState.invalid && "border-destructive text-destructive",
                    )}
                  >
                    <UserIcon className="size-4" />
                    <span className="sr-only">Contact Name</span>
                  </FormLabel>

                  <FormControl>
                    <Input placeholder="Contact name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name={`relatedContacts.relatedContacts.${index}.email`}
              render={({ field, fieldState }) => (
                <FormItem className="flex flex-1 flex-row gap-2">
                  <FormLabel
                    className={cn(
                      "flex size-10 items-center justify-center rounded-md border border-input p-0 text-muted-foreground",
                      fieldState.invalid && "border-destructive text-destructive",
                    )}
                  >
                    <MailIcon className="size-4" />
                    <span className="sr-only">Email address</span>
                  </FormLabel>

                  <div className="flex-1 space-y-2">
                    <FormControl>
                      <Input placeholder="email@example.com" type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name={`relatedContacts.relatedContacts.${index}.phoneNumber`}
              render={({ field, fieldState }) => (
                <FormItem className="flex flex-1 flex-row gap-2">
                  <FormLabel
                    className={cn(
                      "flex size-10 items-center justify-center rounded-md border border-input p-0 text-muted-foreground",
                      fieldState.invalid && "border-destructive text-destructive",
                    )}
                  >
                    <PhoneIcon className="size-4" />
                    <span className="sr-only">Phone Number</span>
                  </FormLabel>

                  <div className="flex-1 space-y-2">
                    <FormControl>
                      <PhoneInput
                        key={String(isLoadingCountries)}
                        className={fieldState.error && "border-destructive"}
                        loadingCountries={isLoadingCountries}
                        countries={countryCodes}
                        countryCodes={countryCodes}
                        placeholder="Enter your phone number"
                        {...field}
                        hasError={fieldState.invalid}
                        onCountryChange={(country) => handleCountrySelect(country!)}
                      />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            {/* Show custom relationship field only for "Other" category */}
            {(contact.relationship === "Other" ||
              !contactCategories.find((c) => c.relationship !== contact.relationship)) && (
              <FormField
                control={form.control}
                name={`relatedContacts.relatedContacts.${index}.customRelationship`}
                render={({ field, fieldState }) => (
                  <FormItem className="flex flex-1 flex-row gap-2">
                    <FormLabel
                      className={cn(
                        "flex size-10 items-center justify-center rounded-md border border-input p-0 text-muted-foreground",
                        fieldState.invalid && "border-destructive text-destructive",
                      )}
                    >
                      <IdCardLanyardIcon className="size-4" />
                      <span className="sr-only">Relationship</span>
                    </FormLabel>

                    <FormControl>
                      <Input
                        placeholder="Specify relationship (e.g., Mediator, Investigator)"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
        </div>

        <div className="mt-2 flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-xs text-destructive hover:text-destructive"
          >
            <Trash2Icon className="size-3" /> Remove
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface AddContactDialogProps {
  relationship: string;
  onAddContact: (contact: Omit<TContact, "relationship">) => void;
  trigger: React.ReactNode;
}

function AddContactDialog({ relationship, onAddContact, trigger }: AddContactDialogProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  // const [selectedContact, setSelectedContact] = useState<(typeof existingContacts)[0] | null>(
  //   null,
  // );
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const filteredContacts = existingContacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleSelectExisting = (contact: (typeof existingContacts)[0]) => {
    onAddContact({
      name: contact.name,
      email: contact.email,
      phoneNumber: contact.phoneNumber,
      dialCode: contact.dialCode,
      contactId: contact.id,
      contactType: null,
    });
    setOpen(false);
    // setSelectedContact(null);
    setSearchTerm("");
  };

  const handleCreateNew = (formData: any) => {
    onAddContact({
      name: formData.name,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      dialCode: formData.dialCode,
      contactId: `new-${Date.now()}`,
      contactType: null,
    });
    setOpen(false);
    setIsCreatingNew(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md px-0">
        <DialogHeader className="px-4 md:px-6">
          <DialogTitle>Add Contact</DialogTitle>
          <DialogDescription>Search existing contacts or create a new one.</DialogDescription>
        </DialogHeader>

        {!isCreatingNew ? (
          <div className="space-y-4">
            <div className="flex w-full items-center gap-2 px-4 md:px-6">
              <label className="relative flex-1">
                <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </label>
              <Button type="button" size="lg" onClick={() => setIsCreatingNew(true)}>
                <Plus className="size-4" />
                New
              </Button>
            </div>

            <div className="max-h-80 space-y-2 overflow-y-auto px-4 md:px-6">
              {filteredContacts.map((contact) => (
                <Card
                  key={contact.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSelectExisting(contact)}
                >
                  <CardContent className="p-3">
                    <div className="font-medium">{contact.name}</div>
                    <div className="text-sm text-muted-foreground">{contact.email}</div>
                    <div className="text-sm text-muted-foreground">
                      {contact.dialCode} {contact.phoneNumber}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <NewContactForm
            onSubmit={handleCreateNew}
            onCancel={() => setIsCreatingNew(false)}
            relationship={relationship.toLowerCase() !== "other" ? relationship : ""}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function NewContactForm({
  onSubmit,
  onCancel,
  relationship,
}: {
  onSubmit: any;
  onCancel: () => void;
  relationship: string;
}) {
  const [formData, setFormData] = useState<TContact>({
    contactId: "",
    dialCode: "",
    email: "",
    name: "",
    phoneNumber: "",
    relationship,
    contactType: null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { countries, countryCodes, isLoadingCountries } = useCountriesLookup();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCountrySelect = (country: CountryCode) => {
    const currentCountry = countries?.find((c) => c.code === country);
    setFormData((prev) => ({ ...prev, dialCode: currentCountry?.dialCode || "" }));
  };

  const handleSubmit = () => {
    const isValid = validateForm();
    if (!isValid) return;

    onSubmit({
      ...formData,
      phoneNumber: formData.phoneNumber,
    });

    console.log({
      ...formData,
      phoneNumber: formData.phoneNumber,
    });
  };

  return (
    <div className="space-y-4 px-4 md:px-6">
      <div>
        <Label htmlFor="name" aria-required className="mb-2">
          Name
        </Label>
        <Input
          id="name"
          value={formData.name}
          placeholder="eg. John Doe"
          onChange={(e) => {
            if (e.target.value.trim()) setErrors({ ...errors, name: "" });
            setFormData({ ...formData, name: e.target.value });
          }}
          required
        />
        {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
      </div>

      <div>
        <Label htmlFor="email" aria-required className="mb-2">
          Email
        </Label>
        <Input
          type="email"
          id="email"
          value={formData.email}
          placeholder="eg. john.doe@example.com"
          onChange={(e) => {
            if (/^\S+@\S+\.\S+$/.test(e.target.value.trim()))
              setErrors({ ...errors, email: "" });
            setFormData({ ...formData, email: e.target.value });
          }}
          required
        />
        {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
      </div>

      <div className="flex w-full flex-col">
        <Label htmlFor="phoneNumber" className="mb-2 inline-block" aria-required>
          Phone Number
        </Label>
        <PhoneInput
          id="phoneNumber"
          key={String(isLoadingCountries)}
          loadingCountries={isLoadingCountries}
          countries={countryCodes}
          placeholder="eg. +234 801 234 5678"
          onCountryChange={(country) => handleCountrySelect(country!)}
          onChange={(value) => {
            if (value && value?.length > (formData.dialCode?.length || 0) + 3)
              setErrors({ ...errors, phoneNumber: "" });
            setFormData({ ...formData, phoneNumber: value || "" });
          }}
        />
        {errors.phoneNumber && (
          <p className="mt-1 text-xs text-destructive">{errors.phoneNumber}</p>
        )}
      </div>

      {relationship === "Other" && (
        <div>
          <Label htmlFor="relationship" className="mb-2 inline-block">
            Relationship
          </Label>
          <Input
            id="relationship"
            placeholder="e.g., Mediator, Investigator, Court Reporter"
            value={formData.relationship}
            onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
          />
        </div>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} type="button">
          Create
        </Button>
      </div>
    </div>
  );
}

export function RelatedContactsStep({ className }: { className?: string }) {
  const form = useFormContext<CaseFormStepsValues>();

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "relatedContacts.relatedContacts",
  });

  const [activeTab, setActiveTab] = useState(contactCategories[0].relationship);

  const handleAddContact = (relationship: string, contactData: TContact) => {
    append({
      ...contactData,
      relationship,
    });
  };

  const getContactsForCategory = (relationship: string) => {
    return fields
      .map((field, index) => ({ ...field, index }))
      .filter((contact) => contact.relationship === relationship);
  };

  return (
    <div className={cn("@container/contacts mx-auto max-w-4xl", className)}>
      <div className="space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full overflow-x-auto md:pl-1!">
            {contactCategories.map((category) => {
              const Icon = category.icon;
              const categoryContacts = getContactsForCategory(category.relationship);

              return (
                <TabsTrigger
                  key={category.relationship}
                  value={category.relationship}
                  className="relative flex w-fit items-center gap-2 py-4"
                >
                  <Icon className="size-4" style={{ color: category.color }} />
                  <span className="hidden @xl/contacts:inline">{category.relationship}</span>
                  {categoryContacts.length > 0 && (
                    <Badge variant="secondary" className="right-1 h-11/12 p-2 text-xs">
                      {categoryContacts.length}
                    </Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {contactCategories.map((category) => {
            const Icon = category.icon;
            const categoryContacts = getContactsForCategory(category.relationship);

            return (
              <TabsContent key={category.relationship} value={category.relationship}>
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`rounded-lg p-2 ${category.color}`}>
                          <Icon className="size-5 text-white" />
                        </div>
                        <div>
                          <CardTitle>{category.relationship}</CardTitle>
                          <CardDescription>{category.description}</CardDescription>
                        </div>
                      </div>

                      <AddContactDialog
                        relationship={category.relationship}
                        onAddContact={(contactData) =>
                          handleAddContact(
                            category.relationship,
                            contactData as any, // TODO: Fix type error here
                          )
                        }
                        trigger={
                          <Button type="button" className="@max-xl/contacts:size-10">
                            <Plus className="size-4" />
                            <span className="not-sr-only @max-xl/contacts:sr-only">
                              Add Contact
                            </span>
                          </Button>
                        }
                      />
                    </div>
                  </CardHeader>

                  <CardContent className="max-h-150 overflow-y-auto">
                    {categoryContacts.length === 0 ? (
                      <div className="text-muted-foreground py-8 text-center">
                        <Icon className="mx-auto mb-4 h-12 w-12 opacity-50" />
                        <p>No contacts added yet</p>
                        <p className="text-sm">Click &quot;Add Contact&quot; to get started</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {categoryContacts.map((contact) => (
                          <ContactCard
                            key={contact.id}
                            contact={contact}
                            index={contact.index}
                            onRemove={() => remove(contact.index)}
                            form={form}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </div>
  );
}
