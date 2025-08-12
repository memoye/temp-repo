import { Case } from "@/types/cases";
import { CaseOverview } from "./case-overview";
import { CaseTasks } from "./case-tasks";

export function CaseSections({ tab, data }: { tab: string; data: Case }) {
  const caseData = data;

  switch (tab) {
    case "overview":
      return <CaseOverview caseData={caseData} />;

    case "contacts":
      return <div>Contacts</div>;

    case "invoices":
      return "invoices";

    case "documents":
      return "documents";

    case "notes":
      return "notes";

    case "tasks":
      return <CaseTasks caseData={caseData} />;

    default:
      return <CaseOverview caseData={caseData} />;
  }
}
