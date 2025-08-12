import { z } from "zod";
import { invoiceSchema } from "@/schemas/invoice-schema";

export interface InvoicesQueryParams {
  Page: number;
  PageSize: number;
  FirmId: string;
  From?: string;
  To?: string;
}

export interface TInvoice {
  title: string;
  invoiceNumber: string;
  subTotal: number;
  total: number;
  tax: number;
  client: z.infer<typeof invoiceSchema>["client"];
  status: number;
}

export type TInvoiceDetails = TInvoice & {
  items: z.infer<typeof invoiceSchema>["items"];
};

export type InvoiceNumberFormat = {
  id: string;
  name: string;
  formatPattern: string;
  description: string;
  example: string;
  category: string;
  displayOrder: number;
  isActive: boolean;
};

export type InvoiceFormData = z.infer<typeof invoiceSchema>;
