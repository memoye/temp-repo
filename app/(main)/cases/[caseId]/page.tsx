import { PageHeader } from "@/app/_components/page-header";
import { PageWrapper } from "@/app/_components/page-wrapper";
import { CasesManager } from "@/services/case-manager";
import { Case } from "@/types/cases";
import { notFound } from "next/navigation";
import { CaseActions } from "./case-actions";
import { CaseDetails } from "./case-details";
import { BackButton } from "@/app/_components/back-button";
import { BriefcaseIcon } from "lucide-react";

export default async function CaseDetailsPage({
  params,
}: {
  params: Promise<{ caseId: Case["id"] }>;
}) {
  const { caseId } = await params;
  const { payload: caseData } = await CasesManager.getById(caseId);

  if (!caseData) {
    notFound();
  }

  return (
    <PageWrapper className="pt-4">
      <BackButton fallback="/cases" />

      <PageHeader
        title={
          <span className="flex items-start gap-2">
            <BriefcaseIcon className="mt-1 size-6 text-muted-foreground" />
            {caseData.title ? `${caseData.title}` : "Case Details"}
          </span>
        }

        // description={caseData.description}
        // pageActions={<CaseActions />}
      />

      <CaseDetails initialData={caseData} />
    </PageWrapper>
  );
}
