import { z } from "zod";

// Address Schema
const AddressSchema = z.object({
  addressLine: z.string().min(1, "Address line is required"),
  city: z.string().min(1, "City is required"),
  region: z.string().min(1, "Region is required"),
  postalCode: z.string().optional(),
  landMark: z.string().optional(),
});

// Client Schema
const invoiceClientSchema = z.object({
  name: z.string().min(1, "Client name is required"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  clientId: z.string(),
  address: AddressSchema,
});

// Invoice Item Schema
const invoiceItemSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "Item name is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  amount: z.number().min(0, "Amount cannot be negative"),
});

// Main Invoice Schema
export const invoiceSchema = z.object({
  name: z.string().min(1, "Invoice title is required"),
  taxAmount: z.number().min(0, "Tax amount cannot be negative"),
  firmId: z.string().min(1, "Firm ID is required"),
  firm: z.string().optional(), // .min(1, "Firm name is required"),
  dueOn: z
    .date()
    .min(new Date(new Date().setHours(0, 0, 0, 0)), "Due date cannot be in the past"),
  status: z.number().int().min(0).optional(),
  client: invoiceClientSchema,
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
});
