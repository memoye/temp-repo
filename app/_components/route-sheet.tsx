"use client";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useRouter } from "next/navigation";
import { BackButton } from "./back-button";
import { XIcon } from "lucide-react";
import { Billing } from "@/services/billing";

export function RouteSheet({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <Sheet open onOpenChange={() => router.back()}>
      <SheetContent className="w-10/12 overflow-y-auto sm:max-w-2xl" showCloseButton={false}>
        <BackButton hideDefaultIcon confirmDialog>
          <XIcon /> Close
        </BackButton>

        {children}
      </SheetContent>
    </Sheet>
  );
}
