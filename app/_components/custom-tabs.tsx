"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

type CustomTabItem = {
  name: string;
  id: string;
  icon: React.ElementType;
};

export function CustomTabs({
  tabItems,
  currentTab,
  onTabChange,
  tabItemClassName,
  className,
  enableScrollIntoView,
}: {
  tabItems: CustomTabItem[];
  currentTab: string;
  onTabChange: (tab: string) => void;
  tabItemClassName?: string;
  className?: string;
  enableScrollIntoView?: boolean;
}) {
  return (
    <nav
      className={cn(
        "sticky top-16 z-50 max-w-full overflow-x-auto border-b border-border bg-accent py-2 group-has-[[data-collapsible=icon]]/sidebar-wrapper:top-12",
        className,
      )}
    >
      <ul className="flex items-center gap-2">
        {tabItems.map((item) => (
          <li className="relative" key={item.name}>
            <CustomTabItem
              item={item}
              currentTab={currentTab}
              onTabChange={onTabChange}
              scrollToView={enableScrollIntoView}
              className={tabItemClassName}
            />
            {currentTab === item.id && (
              <div className="absolute inset-x-0 -bottom-2 h-px w-full animate-in bg-primary fade-in-50 zoom-in-50" />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function CustomTabItem({
  item,
  currentTab,
  onTabChange,
  className,
  scrollToView,
}: {
  item: CustomTabItem;
  currentTab: CustomTabItem["id"];
  onTabChange: (tab: CustomTabItem["id"]) => void;
  className?: string;
  scrollToView?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (scrollToView && currentTab === item.id) {
      ref.current?.scrollIntoView({ behavior: "smooth", inline: "start" });
    }
  }, [currentTab, item.id]);

  return (
    <Button
      ref={ref}
      size="sm"
      type="button"
      variant="ghost"
      className={cn(
        "cursor-pointer scroll-mx-4",
        currentTab === item.id ? "bg-secondary text-primary" : "hover:bg-secondary",
        className,
      )}
      onClick={() => onTabChange(item.id)}
    >
      <item.icon className="size-4" /> {item.name}
    </Button>
  );
}
