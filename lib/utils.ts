import { ValueUnion } from "@/types/utils";
import { CaseStatuses, TaskPriorities, TaskStatuses } from "./enum-values";
import { customAlphabet } from "nanoid";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Event } from "@/types/schedules";
import { addMinutes } from "date-fns";
import { showWarningToast } from "./toast";
import DOMPurify from "dompurify";
import type { TaskItem, TaskStatus } from "@/types/tasks";

/**
 * className helper
 **/
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Capitalize the first letter of a given string
 **/
export function capitalize(val: string) {
  return `${val[0]?.toUpperCase()}${val?.slice(1)}`;
}

export function decodeJwtPayload(token: string) {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split("")
      .map((c) => `%${("00" + c.charCodeAt(0).toString(16)).slice(-2)}`)
      .join(""),
  );
  return JSON.parse(jsonPayload);
}

export const formatCurrency = (
  amount: number,
  options?: Intl.NumberFormatOptions & { locale?: string },
): string => {
  return new Intl.NumberFormat(options?.locale || "en-NG", {
    style: "currency",
    currency: options?.currency || "NGN",
    ...options,
  }).format(amount);
};

export const getInitials = (user?: { given_name?: string; family_name?: string } | string) =>
  typeof user === "string"
    ? user
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : `${user?.given_name?.[0] ?? ""}${user?.family_name?.[0] ?? ""}`;

export const noop = () => {};

/**
 * Check if two objects are equal
 */
export function isEqual(obj1: Record<string, any>, obj2: Record<string, any>) {
  if (typeof obj1 !== "object" || obj1 === null || typeof obj2 !== "object" || obj2 === null) {
    return obj1 === obj2;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (!obj2.hasOwnProperty(key) || !isEqual(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
}

/**
 * Get background and text colors for status badges
 **/
export function getStatusColors(status?: string | number | null) {
  const [neutral, complete, success, pending, error] = [
    "bg-accent text-accent-foreground",
    "bg-secondary text-primary",
    "bg-success/15 text-success",
    "bg-warning/15 text-warning",
    "bg-destructive/15 text-destructive",
  ];

  if (!status) return neutral;

  const s = String(status).toLowerCase();

  switch (true) {
    case ["open", "paid", "active", "1", 1, "confirmed", "paid", "success"].includes(s):
      return success;

    case ["in progress", 2, "pending", "court document"].includes(s):
      return pending;

    case ["completed", "sent", "awaiting confirmation"].includes(s):
      return complete;

    case ["closed", "overdue", false, "cancelled", "blocked", "failed"].includes(s):
      return error;

    default:
      return neutral;
  }
}

export function getCaseStatusLabel(
  unit: ValueUnion<typeof CaseStatuses>,
): keyof typeof CaseStatuses | string {
  switch (unit) {
    case CaseStatuses.Active:
      return "Active";
    case CaseStatuses.Closed:
      return "Closed";
    default:
      return "Unknown Status";
  }
}

const prefixes: Record<string, unknown> = {};

interface GenerateIdOptions {
  length?: number;
  separator?: string;
}

export function generateId(
  prefixOrOptions?: keyof typeof prefixes | GenerateIdOptions,
  inputOptions: GenerateIdOptions = {},
) {
  const finalOptions = typeof prefixOrOptions === "object" ? prefixOrOptions : inputOptions;

  const prefix = typeof prefixOrOptions === "object" ? undefined : prefixOrOptions;

  const { length = 12, separator = "_" } = finalOptions;
  const id = customAlphabet(
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
    length,
  )();

  return prefix ? `${prefixes[prefix]}${separator}${id}` : id;
}

/**
 * A function to log to the console in development mode
 * @param args Whatever you want to log
 */
export function devLog(...args: any) {
  if (process.env.NODE_ENV === "development") {
    console.dir("DevLog: (⚠️⚠️This is only logged in development mode⚠️⚠️)", ...args);
  }
}

/**
 * Flatten a nested object into a URLSearchParams object
 */
export function flattenToSearchParams(
  obj: Record<string, unknown>,
  prefix: string = "",
): string {
  const params = new URLSearchParams();

  function recurse(o: Record<string, unknown>, path: string) {
    for (const [key, value] of Object.entries(o)) {
      const newPath = path ? `${path}[${encodeURIComponent(key)}]` : encodeURIComponent(key);

      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        recurse(value as Record<string, unknown>, newPath);
      } else if (Array.isArray(value)) {
        value.forEach((item) => {
          params.append(`${newPath}[]`, String(item));
        });
      } else {
        params.append(newPath, String(value));
      }
    }
  }

  recurse(obj, prefix);
  return params.toString();
}

/**
 * Remove keys without values from searchParams
 */
export function trimSearchParams(searchParams: string) {
  const params = new URLSearchParams(searchParams);

  const paramsObj = Object.fromEntries(params);

  Object.entries(paramsObj).forEach(([key, val]) => {
    if (!val) params.delete(key);
  });

  return params.toString();
}

export type CalendarEvent = {
  title: Event["title"];
  start: Date;
  end: Date;
  data: Event;
  type: "appointment" | "blockout";
  allDay: boolean;
};

export function transformCalendarEvent(event: Event) {
  const start = new Date(event.scheduledAt);
  const end = addMinutes(new Date(event.scheduledAt), event.durationMinutes);

  return {
    title: event.title,
    start,
    end,
    data: event,
    type: "appointment",
    allDay: false,
  };
}

export function validateFolderName(input: string) {
  // Check if input is empty or undefined
  if (!input || input.trim() === "") {
    return "";
  }

  // Trim leading and trailing whitespace
  // const trimmedName = input.trim();

  // Replace spaces with underscores

  // Additional validation rules
  const validationRules = [
    {
      test: input.length > 0,
      error: "Folder name must contain valid characters",
    },
    {
      test: input.length <= 255,
      error: "Folder name cannot exceed 255 characters",
    },
    {
      test: !/^[.-]/.test(input),
      error: "Folder name cannot start with a period or hyphen",
    },
    {
      test: !/[.-]$/.test(input),
      error: "Folder name cannot end with a period or hyphen",
    },
  ];

  // Check validation rules
  const failedRule = validationRules.find((rule) => !rule.test);

  if (failedRule) showWarningToast(failedRule?.error);

  const sanitizedName = input
    .replace(/\s+/g, "_") // Replace one or more spaces with a single underscore
    .replace(/[^a-zA-Z0-9_-]/g, ""); // Remove any characters that aren't alphanumeric, underscore, or hyphen

  return sanitizedName;
}

export type TaskColumnId = `COL__${TaskStatus}`;

export function groupTasksByStatus(tasks?: TaskItem[]): Record<TaskColumnId, TaskItem[]> {
  const defaultGroup = {
    [`COL__${TaskStatuses.Todo}`]: [],
    [`COL__${TaskStatuses.NotStarted}`]: [],
    [`COL__${TaskStatuses.InProgress}`]: [],
    [`COL__${TaskStatuses.Completed}`]: [],
  };

  if (!tasks) return defaultGroup as unknown as Record<TaskColumnId, TaskItem[]>;

  const groupedTasks = tasks.reduce(
    (acc, task) => {
      const status = `COL__${task.status}` as const;
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(task);
      return acc;
    },
    defaultGroup as unknown as Record<TaskColumnId, TaskItem[]>,
  );

  return {
    ...defaultGroup,
    ...groupedTasks,
  };
}

export function getTaskStatusLabel(status: TaskStatus) {
  switch (status) {
    case TaskStatuses.Completed:
      return "Completed";
    case TaskStatuses.InProgress:
      return "In Progress";
    case TaskStatuses.NotStarted:
      return "Not Started";
    case TaskStatuses.Todo:
      return "Todo";
    default:
      return "Unknown";
  }
}

export function sanitizeHTMLString(html: string) {
  return DOMPurify.sanitize(html);
}

export function objectIsEmpty(obj: Record<string, unknown>) {
  return Object.keys(obj).length === 0;
}