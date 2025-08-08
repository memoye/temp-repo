"use client";

import type { Case } from "@/types/cases";
import { CaseTabs } from "./case-tabs";
import { useQueryState } from "nuqs";
import { CaseSections } from "./case-sections/case-sections";

export function CaseDetails({ initialData }: { initialData: Case }) {
  const [tab, setTab] = useQueryState("cTab", {
    defaultValue: "overview",
    history: "replace",
  });

  const caseData = initialData;

  return (
    <div>
      <CaseTabs tab={tab} onTabChange={setTab} />

      <section className="@container/case-section space-y-6 pt-4">
        <CaseSections tab={tab} data={caseData} />
      </section>
    </div>
  );
}
