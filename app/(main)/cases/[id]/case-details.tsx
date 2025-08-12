"use client";

import * as React from "react";
import type { Case } from "@/types/cases";
import { CaseTabs } from "./case-tabs";
import { useQueryState } from "nuqs";
import { CaseSections } from "./case-sections/case-sections";
import type { Options as SetQueryStateOptions } from "nuqs";

export const CaseDetailsContext = React.createContext<{
  tabsKey: "cTab";
  tab: string;
  setTab: (
    value: string | ((old: string) => string | null) | null,
    options?: SetQueryStateOptions,
  ) => Promise<URLSearchParams>;
} | null>(null);

export function CaseDetails({ initialData }: { initialData: Case }) {
  const [tab, setTab] = useQueryState("cTab", {
    defaultValue: "overview",
    history: "replace",
  });

  const caseData = initialData;

  return (
    <CaseDetailsContext.Provider value={{ tabsKey: "cTab", tab, setTab }}>
      <CaseTabs tab={tab} onTabChange={setTab} />

      <section className="@container/case-section space-y-6">
        <CaseSections tab={tab} data={caseData} />
      </section>
    </CaseDetailsContext.Provider>
  );
}

export function useCaseDetailsContext() {
  const context = React.useContext(CaseDetailsContext);
  if (!context) {
    throw new Error("useCaseDetailsContext must be used within a CaseDetailsProvider");
  }
  return context;
}
