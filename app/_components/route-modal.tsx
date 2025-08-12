"use client";

import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function RouteModal({ children, className }: { children: React.ReactNode, className?: string }) {
  const router = useRouter();

  return (
    <Dialog open onOpenChange={() => router.back()}>
      <DialogContent
        className={cn("max-h-[calc(100dvh-10rem)] overflow-y-auto py-0 sm:max-w-[500px] md:max-w-[650px] lg:max-w-[700px]", className)}
        showCloseButton={false}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}
