import { z } from "zod";
import {
  CaseBillingMethods,
  CaseStatuses,
  CaseCustomFieldTypes,
  CasePermissionUserTypes,
} from "@/lib/enum-values";
import { getUserSchema } from "./common";
import { taskSchema } from "./tasks-schema";
import type { CaseBillingMethod, CaseCustomFieldType, CaseStatus } from "@/types/cases";

export const customFieldOptionSchema = z.object({
  id: z.number().int(),
  name: z.string().optional(),
  value: z.any(),
  description: z.string().optional(),
});

export const customFieldSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string(),
  value: z.any(),
  fieldType: z
    .number()
    .refine(
      (value) => Object.values(CaseCustomFieldTypes).includes(value as CaseCustomFieldType),
      { message: "Select field type" },
    ),
  options: z.array(customFieldOptionSchema).nullable(),
});

export const generalInfoSchema = z.object({
  // General Info
  name: z.string().min(1, { message: "Name is required" }),
  description: z.string(),
  client: getUserSchema("client", "Client is required"),
  fileNumber: z.string().optional(),
  firmId: z.string({ message: "Firm ID not found" }),
  status: z
    .number()
    .refine((value) => Object.values(CaseStatuses).includes(value as CaseStatus), {
      message: "Select status from the list",
    })
    .optional(),
  state: z
    .object(
      {
        id: z.number().min(1, { message: "Select location" }),
        name: z.string(),
      },
      { required_error: "Location is required." },
    )
    .required(),
  courtId: z.number().min(1, { message: "Court is required" }),
  originatingLawyer: getUserSchema("solicitor", "Originating solicitor is required"),
  responsibleLawyers: z
    .array(getUserSchema("solicitor").optional())
    .min(1, "Select at least one lawyer")
    .optional(),
  documentFolder: z.object({
    name: z.string().min(1, "Please enter folder name."),
    categoryId: z.number().min(1, "Please select category.").nullable(),
  }),
  practiceArea: z.object({
    id: z.string().min(1, { message: "Select a practice area" }),
    name: z.string().min(1, { message: "Select a practice area" }),
  }),
  openDate: z.date().nullable().optional(),
  closedDate: z.date().nullable().optional(),
  nextCourtDate: z.date().nullable().optional(),
});

export const contactSchema = z.object({
  name: z.string().min(1, { message: `Contact Name is required` }),
  email: z.string().email({ message: `Contact Email is invalid` }),
  phoneNumber: z.string().min(1, { message: `Contact Phone Number is required` }),
  dialCode: z.string().min(1, { message: `Contact Dial Code is required` }),
  contactId: z.string().min(1, { message: `Select from list or create new` }),
  relationship: z.string(), //.min(0, { message: `Contact Relationship is required` }),
  contactType: z
    .number()
    // .refine(
    //   (value) =>
    //     Object.values(ContactTypes).includes(value as TContactType),
    //   { message: "Select 'Individual' or 'Organization'" },
    // )
    .nullable()
    .optional(),
});

export const relatedContactsSchema = z.object({
  relatedContacts: z.array(contactSchema).optional().default([]).optional(),
});

export const permissionsSchema = z.object({
  permission: z.object({
    type: z
      .number({ message: "Select permission type" })
      .min(1, { message: "Select permission type from options" }),
    permissions: z
      .array(
        z.union([
          z
            .object({
              userType: z
                .number()
                .refine(
                  (value) => Object.values(CasePermissionUserTypes).includes(value as any), // as TPermissionUserType),
                  { message: "Select permission user type" },
                )
                .optional(),
              value: z.string(),
            })
            .optional(),
          getUserSchema("user").optional(),
        ]),
      )
      .optional(),
  }),
  blockedUsers: z.array(getUserSchema("user").optional()).optional(),
});

export const customFieldsSchema = z.object({
  customFields: z.array(customFieldSchema).optional(),
});

export const billingPreferencesSchema = z.object({
  isBillable: z.boolean({ required_error: "Specify if case is billable" }),
  billingPreference: z.object({
    billingMethod: z
      .number()
      .refine(
        (value) => Object.values(CaseBillingMethods).includes(value as CaseBillingMethod),
        { message: "Select billing method" },
      )
      .optional(),
    amount: z.number().optional(),
    courtAppearanceFee: z.number().optional(),
    budgetNotificationSettings: z.object({
      amount: z.number().optional(),
      isPercentage: z.boolean().optional(),
      value: z.number().optional(),
    }),
    balanceNotificationSettings: z.object({
      amount: z.number().optional(),
      isPercentage: z.boolean().optional(),
      value: z.number().optional(),
    }),
  }),
  sendInvoiceToAll: z.boolean({ required_error: "Specify if invoice should be sent to all" }),
});

// Combine all schemas
export const caseFormSchema = z.object({
  generalInfo: generalInfoSchema,
  relatedContacts: relatedContactsSchema,
  permissions: permissionsSchema,
  customFields: customFieldsSchema,
  billing: billingPreferencesSchema,
});

export const caseNoteSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z
    .string()
    .min(17, {
      message: "The description must be at least 10 characters.",
    })
    .max(500, {
      message: "The description must be at most 500 characters.",
    }),
  nextActionDate: z
    .date({
      required_error: "Select date.",
    })
    .optional(),
});

export const caseNoteWithTaskSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z
    .string()
    .min(17, {
      message: "The description must be at least 10 characters.",
    })
    .max(500, {
      message: "The description must be at most 500 characters.",
    }),
  nextActionDate: z
    .date({
      required_error: "Select date.",
    })
    .optional(),
  task: taskSchema.optional(),
});
