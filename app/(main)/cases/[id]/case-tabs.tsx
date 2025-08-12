"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FileCheckIcon,
  FileStackIcon,
  FileTextIcon,
  LayoutListIcon,
  NotebookPenIcon,
  UsersRoundIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";

export const caseNavItems = [
  {
    icon: LayoutListIcon,
    name: "Overview",
    tab: "overview",
  },
  {
    icon: UsersRoundIcon,
    name: "Contacts",
    tab: "contacts",
  },
  {
    icon: FileTextIcon,
    name: "Inoices",
    tab: "invoices",
  },
  {
    icon: FileCheckIcon,
    name: "Tasks",
    tab: "tasks",
  },
  {
    icon: FileStackIcon,
    name: "Documents",
    tab: "documents",
  },
  {
    icon: NotebookPenIcon,
    name: "Notes",
    tab: "notes",
  },
];

export function CaseTabs({
  tab,
  onTabChange,
}: {
  tab: string;
  onTabChange: (tab: string) => void;
}) {
  return (
    <nav className="sticky top-16 z-50 max-w-full overflow-x-auto border-b border-border bg-accent py-2 group-has-[[data-collapsible=icon]]/sidebar-wrapper:top-12">
      <ul className="flex items-center gap-2">
        {caseNavItems.map((item) => (
          <li className="relative" key={item.name}>
            <CaseTabItem item={item} currentTab={tab} onTabChange={onTabChange} />
            {tab === item.tab && (
              <div className="absolute inset-x-0 -bottom-2 h-px w-full animate-in bg-primary fade-in-50 zoom-in-50" />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

type TabItem = (typeof caseNavItems)[number];
function CaseTabItem({
  item,
  currentTab,
  onTabChange,
}: {
  item: TabItem;
  currentTab: TabItem["tab"];
  onTabChange: (tab: TabItem["tab"]) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (currentTab === item.tab) {
      ref.current?.scrollIntoView({ behavior: "smooth", inline: "nearest" });
    }
  }, [currentTab, item.tab]);

  return (
    <Button
      ref={ref}
      size="sm"
      type="button"
      variant="ghost"
      className={cn(
        "cursor-pointer scroll-mx-4",
        currentTab === item.tab ? "bg-secondary text-primary" : "hover:bg-secondary",
      )}
      onClick={() => onTabChange(item.tab)}
    >
      <item.icon className="size-4" /> {item.name}
    </Button>
  );
}
