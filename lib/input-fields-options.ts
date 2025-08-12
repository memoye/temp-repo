import {
  CaseBillingMethods,
  CasePermissionUserTypes,
  ClientTypes,
  EventReminderTypes,
  RecurringRuleTypes,
  TaskPriorities,
  TaskReminderTypes,
  TaskStatuses,
  TimeUnits,
} from "./enum-values";

export const recurringRuleTypeOptions = [
  {
    label: "Daily",
    value: RecurringRuleTypes.Daily,
  },
  {
    label: "Weekly",
    value: RecurringRuleTypes.Weekly,
  },
  {
    label: "Monthly",
    value: RecurringRuleTypes.Monthly,
  },
  {
    label: "Custom",
    value: RecurringRuleTypes.Custom,
  },
];

export const daysOfWeekOptions = [
  { label: "Sunday", value: 0 },
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
];

export const eventReminderTypeOptions = [
  { value: EventReminderTypes.Email, label: "Email Notification" },
  { value: EventReminderTypes.InApp, label: "In-App Notification" },
  { value: EventReminderTypes.Both, label: "Both Email and In-App Notifications" },
];

export const taskReminderTypeOptions = [
  { value: TaskReminderTypes.Email, label: "Email Notification" },
  { value: TaskReminderTypes.Push, label: "Push Notification" },
];

export const timeUnitOptions = [
  { value: TimeUnits.Minutes, label: "Minutes" },
  { value: TimeUnits.Hours, label: "Hours" },
  { value: TimeUnits.Days, label: "Days" },
  // { value: TimeUnits., label: "Weeks" },
];

export const clientTypeOptions = [
  {
    value: ClientTypes.Individual,
    label: "Individual",
  },
  {
    value: ClientTypes.Organization,
    label: "Organization",
  },
];

export const casePermissionUserTypeOptions = [
  {
    value: CasePermissionUserTypes.SuperAdmin,
    label: "Super Admin",
  },
  {
    value: CasePermissionUserTypes.Admin,
    label: "Admin",
  },
  {
    value: CasePermissionUserTypes.Regular,
    label: "Regular",
  },
];

export const caseBillingMethodOptions = [
  { label: "Method 1", value: CaseBillingMethods.Card },
  { label: "Method 2", value: CaseBillingMethods.Bank },
];

export const taskPriorityOptions = [
  { label: "Normal", value: TaskPriorities.Normal },
  { label: "High", value: TaskPriorities.High },
];

export const taskStatusOptions = [
  { label: "Todo", value: TaskStatuses.Todo },
  { label: "Not Started", value: TaskStatuses.NotStarted },
  { label: "In Progress", value: TaskStatuses.InProgress },
  { label: "Completed", value: TaskStatuses.Completed },
];
