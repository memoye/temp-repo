"use client";

import { RouteSheet } from "@/app/_components/route-sheet";
import { SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ClientForm } from "../../_components/client-form";
import { Suspense } from "react";
import { LoadingDots } from "@/components/ui/loading-dots";
import { useRouter } from "next/navigation";

export default function NewClientPageIntercept() {
  const router = useRouter();

  return (
    <RouteSheet>
      <SheetHeader className="sticky top-0 z-50 bg-background">
        <SheetTitle id="client-form-title">New Client</SheetTitle>
        <SheetDescription>Enter client details below</SheetDescription>
      </SheetHeader>

      <Suspense
        fallback={
          <div className="grid h-full place-items-center gap-1">
            <div className="flex flex-col items-center gap-2">
              <div className="font-semibold">Loading client form</div>
              <div className="mb-1 text-sm">Please wait...</div>
              <LoadingDots className="text-accent-foreground" />
            </div>
          </div>
        }
      >
        <ClientForm
          onCancel={() => router.back()}
          onSubmitSuccess={() => router.back()}
          className="px-6 pb-12"
        />
      </Suspense>
    </RouteSheet>
  );
}
