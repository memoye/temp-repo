import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/app/_components/page-header";
import { PageWrapper } from "@/app/_components/page-wrapper";

export default function ClientsPage() {
  return (
    <PageWrapper className="space-y-6 py-4">
      <PageHeader
        title="Clients"
        description="Manage and track all clients"
        pageActions={
          <Button type="button" asChild>
            <Link href="/clients/new">New Client</Link>
          </Button>
        }
      />
    </PageWrapper>
  );
}
