import { z } from "zod";
import {
  caseFormStepsSchema,
  caseFormValuesScheme,
  caseNoteSchema,
  contactSchema,
} from "@/schemas/cases-schema";
import { CaseStatuses, CaseCustomFieldTypes, CaseBillingMethods } from "@/lib/enum-values";
import type { ILookupItem, LookupItem } from "./common";
import type { ValueUnion } from "./utils";

export type CaseFormStepsValues = z.infer<typeof caseFormStepsSchema>;

export type CaseFormValues = z.infer<typeof caseFormValuesScheme>;

export type CaseNoteValues = z.infer<typeof caseNoteSchema>;

export type CaseLookups = Record<
  | "caseStatus"
  | "taskStatus"
  | "contactTypes"
  | "billingMethod"
  | "permissionUserTypes"
  | "permissionTypes",
  LookupItem[]
>;

export type CaseCustomFieldType = ValueUnion<typeof CaseCustomFieldTypes>;

export type CaseStatus = ValueUnion<typeof CaseStatuses>;

export type CaseBillingMethod = ValueUnion<typeof CaseBillingMethods>;

export interface CustomCaseFieldLookupItem extends ILookupItem {
  description: string;
  fieldType: CaseCustomFieldType;
  options: Array<ILookupItem & { description: string }>;
}

type User = {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  dialCode: string;
  contactId: string;
  relationship: string;
  contactType: number;
};

export interface CaseItem {
  id: string;
  title: string;
  assignedTo: string;
  court: LookupItem;
  city: string;
  region: string;
  state: LookupItem;
  permission: number;
  openDate: string;
  status: CaseStatus;
}

export interface CaseNote {
  createdBy: string;
  updatedBy: string;
  id: number;
  note: string;
  nextActionDate: string;
}

export interface Case {
  description: string;
  originatingLawyer: User;
  originatingClient: User;
  billingPreference: {
    billingMethod: number;
    amount: number;
    courtAppearanceFee: number;
    budget: {
      amount: number;
      isPercentage: boolean;
      value: number;
    };
    balance: {
      amount: number;
      isPercentage: boolean;
      value: number;
    };
  };
  practiceArea: {
    id: string;
    name: string;
  };
  client: User;
  closedDate: string;
  nextCourtDate: string;
  relatedContacts: User[];
  responsibleLawyers: User[];
  payers: User[];
  balanceNotifications: User[];
  budgetNotifications: User[];
  id: string;
  title: string;
  assignedTo: string;
  court: {
    id: number;
    name: string;
  };
  city: string;
  region: string;
  state: {
    id: number;
    name: string;
  };
  permission: number;
  openDate: string;
  status: CaseStatus;
  documentFolder: {
    name: string;
    category: string;
    path: string | null;
    categoryId: number;
  };
}

export type CaseContact = z.infer<typeof contactSchema>;
