import { PageHeader } from "@/app/_components/page-header";
import { PageWrapper } from "@/app/_components/page-wrapper";
import { Button } from "@/components/ui/button";
import { Settings2Icon } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Billing & Invoicing",
};

export default function InvoicesPage() {
  return (
    <PageWrapper className="space-y-6 py-4">
      <PageHeader
        title="Invoices"
        description="Manage and track all invoices"
        pageActions={
          <div className="flex items-center gap-2">
            <Button type="button" asChild>
              <Link href="/invoices/new">New Invoice</Link>
            </Button>

            <Button variant="outline" type="button" asChild>
              <Link href="/invoice/settings">
                <Settings2Icon /> Settings
              </Link>
            </Button>
          </div>
        }
      />
    </PageWrapper>
  );
}
