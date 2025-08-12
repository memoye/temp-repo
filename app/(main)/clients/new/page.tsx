import { PageWrapper } from "@/app/_components/page-wrapper";
import { ClientForm } from "../_components/client-form";
import { PageHeader } from "@/app/_components/page-header";
import { BackButton } from "@/app/_components/back-button";

export default function NewClient() {
  return (
    <PageWrapper className="pt-4 pb-12">
      <BackButton fallback="/clients" />

      <PageHeader
        title="New Client"
        titleProps={{ id: "client-form-title" }}
        description="Enter client details below"
      />
      <ClientForm className="@3xl/main:max-w-3xl @3xl/main:rounded-lg @3xl/main:bg-background @3xl/main:px-6 @3xl/main:py-6" />
    </PageWrapper>
  );
}
