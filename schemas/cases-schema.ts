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
  description: z
    .string({ required_error: "Description is required." })
    .min(17, {
      message: "The description must be at least 10 characters.",
    })
    .max(500, {
      message: "The description must be at most 500 characters.",
    }),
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
      { id: z.number().min(1, { message: "Location is required" }), name: z.string() },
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
    categoryId: z
      .number({ message: "Document category is required" })
      .min(1, "Document category is required")
      .nullable(),
    name: z.string().min(1, "Please enter folder name."),
  }),
  practiceArea: z.object({
    id: z.string().min(1, { message: "Select a practice area" }),
    name: z.string().min(1, { message: "Select a practice area" }),
  }),
  openDate: z.any().nullable().optional(),
  closedDate: z.any().nullable().optional(),
  nextCourtDate: z.any().nullable().optional(),
});

export const contactSchema = z.object({
  name: z.string().min(1, { message: `Contact Name is required` }),
  email: z.string().email({ message: `Contact Email is invalid` }),
  phoneNumber: z.string().min(1, { message: `Contact Phone Number is required` }),
  dialCode: z.string().min(1, { message: `Contact Dial Code is required` }),
  contactId: z.string().optional(), // .min(1, { message: `Select from list or create new` }),
  relationship: z.string(), //.min(0, { message: `Contact Relationship is required` }),
  contactType: z
    .number()
    // .refine(
    //   (value) =>
    //     Object.values(ContactTypes).includes(value as TContactType),
    // { message: "Select 'Individual' or 'Organization'" },
    // )
    .nullable()
    .optional(),
});

export const relatedContactsSchema = z.object({
  relatedContacts: z.array(contactSchema).superRefine((contacts, ctx) => {
    const seenIds = new Set<string>();
    const seenEmails = new Set<string>();
    const seenPhones = new Set<string>();

    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i];

      // Check for duplicate IDs (only if contact has an ID)
      if (contact.contactId && contact.contactId !== "") {
        if (seenIds.has(contact.contactId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "This contact has already been added",
            path: [i, "contactId"],
          });
        } else {
          seenIds.add(contact.contactId);
        }
      }

      // Check for duplicate emails (for new contacts)
      if (seenEmails.has(contact.email)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "A contact with this email already exists",
          path: [i, "email"],
        });
      } else {
        seenEmails.add(contact.email);
      }

      // Check for duplicate phone numbers (for new contacts)
      const fullPhone = `${contact.dialCode}${contact.phoneNumber}`;
      if (seenPhones.has(fullPhone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "A contact with this phone number already exists",
          path: [i, "phoneNumber"],
        });
      } else {
        seenPhones.add(fullPhone);
      }
    }
  }),
});

const permissionItemSchema = z.object({
  value: z.string().min(1, { message: "Permission value is required" }),
  userType: z
    .number()
    .refine((value) => Object.values(CasePermissionUserTypes).includes(value as any), {
      message: "Invalid user type selected",
    }),
});

export const permissionsSchema = z.object({
  permission: z
    .object({
      type: z
        .number({ message: "Select permission type" })
        .min(1, { message: "Select permission type from options" }),
      permissions: z.array(permissionItemSchema).optional(),
    })
    .refine(
      (data) => {
        // If type is 2 (specific permissions), then permissions array must exist and not be empty
        if (data.type === 2) {
          return data.permissions && data.permissions.length > 0;
        }
        return true;
      },
      {
        message: "Select at least one user or group when using specific permissions",
        path: ["permissions"], // This will show the error on the permissions field
      },
    ),
  blockedUsers: z.array(getUserSchema("user")).optional(),
});

export const customFieldsSchema = z.object({
  customFields: z.array(customFieldSchema).optional(),
});

export const billingPreferencesSchema = z.object({
  isBillable: z.boolean({ required_error: "Specify if case is billable" }),
  balanceNotifications: z.array(getUserSchema("user").optional()).optional(),
  budgetNotifications: z.array(getUserSchema("user").optional()).optional(),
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
  payers: z.array(getUserSchema("payer", "Select payer").optional()).optional(),
  sendInvoiceToAll: z.boolean({ required_error: "Specify if invoice should be sent to all" }),
});

// Combine all schemas
export const caseFormStepsSchema = z.object({
  generalInfo: generalInfoSchema,
  relatedContacts: relatedContactsSchema,
  permissions: permissionsSchema,
  customFields: customFieldsSchema,
  billing: billingPreferencesSchema,
});

const {
  shape: { generalInfo, relatedContacts, permissions, customFields, billing },
} = caseFormStepsSchema;

export const caseFormValuesScheme = z.object({
  ...generalInfo.shape,
  ...relatedContacts.shape,
  ...permissions.shape,
  ...customFields.shape,
  ...billing.shape,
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
