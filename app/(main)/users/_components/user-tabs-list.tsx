"use client";

import { useQueryState } from "nuqs";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

export function UsersTabsList() {
  const [tab, setTab] = useQueryState("tab", {
    defaultValue: "",
    history: "replace",
  });

  return (
    <TabsList className="p-0" defaultValue={tab} aria-label="Calendar tabs navigation">
      <TabsTrigger className="font-bold" value="firm" onClick={() => setTab("firm")}>
        Team Members
      </TabsTrigger>
      <TabsTrigger className="font-bold" value="personal" onClick={() => setTab("personal")}>
        Roles
      </TabsTrigger>
    </TabsList>
  );
}
