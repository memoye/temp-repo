import type { FormStep } from "@/types/common";
import {
  billingPreferencesSchema,
  customFieldsSchema,
  generalInfoSchema,
  permissionsSchema,
  relatedContactsSchema,
} from "@/schemas/cases-schema";

import { GeneralInfoStep } from "@/app/(main)/cases/_components/case-form/general-info-step";
import { RelatedContactsStep } from "@/app/(main)/cases/_components/case-form/related-contacts-step";
import { PermissionsStep } from "@/app/(main)/cases/_components/case-form/permissions-step";
import { CustomFieldsStep } from "@/app/(main)/cases/_components/case-form/custom-fields-step";
import { BillingPreferencesStep } from "@/app/(main)/cases/_components/case-form/billing-preferences-step";

export const newCaseSteps: FormStep[] = [
  {
    id: "generalInfo",
    label: "General Information",
    description: "Case title and identification",
    schema: generalInfoSchema,
    component: GeneralInfoStep,
  },
  {
    id: "relatedContacts",
    label: "Related Contacts",
    description: "Add witnesses, opposing parties, and other relevant contacts",
    schema: relatedContactsSchema as any, // TODO: fix schema
    component: RelatedContactsStep,
  },
  {
    id: "permissions",
    label: "Permissions",
    description: "Manage permissions for this case",
    schema: permissionsSchema,
    component: PermissionsStep,
  },
  {
    id: "customFields",
    label: "Custom Fields",
    description: "Manage custom information for this case.",
    schema: customFieldsSchema,
    component: CustomFieldsStep,
  },
  {
    id: "billing",
    label: "Billing",
    description: "Manage billing preferences for this case.",
    schema: billingPreferencesSchema,
    component: BillingPreferencesStep,
  },

  // {
  //   id: "permissions",
  //   label: "Permissions",
  //   description: "Description and status",
  //   schema: caseDetailsSchema,
  //   component: () => "DetailsStep",
  // },
  // {
  //   id: "customFields",
  //   label: "Custom Fields",
  //   description: "Upload relevant files",
  //   schema: documentsSchema,
  //   component: () => "DocumentsStep",
  // },
  // {
  //   id: "billingPreferences",
  //   label: "Billing Preferences",
  //   description: "Upload files",
  //   schema: documentsSchema,
  //   component: () => "tep",
  // },
];
