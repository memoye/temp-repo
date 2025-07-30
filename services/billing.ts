import { api } from "@/lib/api";
import type {
  InvoiceFormData,
  InvoiceNumberFormat,
  InvoicesQueryParams,
  TInvoice,
  TInvoiceDetails,
} from "@/types/invoice";

const config = { service: "billing", requireAuth: true } as const;

class BillingService {
  readonly invoices = {
    /**
     * Create new invoice
     */
    create: (data: InvoiceFormData) => api.post<boolean>("/", data),

    /**
     * Get all invoices
     */
    getAll: (params?: Partial<InvoicesQueryParams>) =>
      api.get<TInvoice[]>("/", { ...config, params }),

    /**
     * Get invoice details
     */
    getById: (invoiceNumber: string) =>
      api.get<TInvoiceDetails>(`/${invoiceNumber}`, { ...config }),

    /**
     * Mark invoice as paid
     */
    markAsPaid: (invoiceNumber: string) =>
      api.post<boolean>(`/${invoiceNumber}/mark-as-paid`, null, { ...config }),

    /**
     * Mark invoice as failed
     */
    markAsFailed: (invoiceNumber: string) =>
      api.post<boolean>(`/${invoiceNumber}/mark-as-failed`, null, { ...config }),

    /**
     * Get all invoice format templates
     */
    getFormats: () =>
      api.get<InvoiceNumberFormat[]>("/invoice-format-templates", { ...config }),

    /**
     * Set current invoice format.
     */
    updateFormat: (data: { invoiceNumberFormat: string }) =>
      api.post<boolean>("/invoice-format-templates/create-firm-settings", data, { ...config }),

    /**
     * Get current invoice format.
     */
    getCurrentFormat: () =>
      api.post<string>("/invoice-format-templates/format-settings", null, { ...config }),
  };
}

export const Billing = new BillingService();
