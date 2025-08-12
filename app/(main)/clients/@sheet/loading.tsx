"use client";

import { RouteSheet } from "@/app/_components/route-sheet";
import { LoadingDots } from "@/components/ui/loading-dots";

export default function LoadingClientSeetParallel() {
  return (
    <RouteSheet>
      <div className="grid h-full place-items-center gap-1">
        {/* <Logo /> */}
        <LoadingDots className="text-primary" size="md" />
      </div>
    </RouteSheet>
  );
}
