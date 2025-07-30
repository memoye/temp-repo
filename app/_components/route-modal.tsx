import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export function RouteModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <Dialog open onOpenChange={() => router.back()}>
      <DialogContent
        className="max-h-[calc(100dvh-10rem)] overflow-y-auto py-0 sm:max-w-[500px] md:max-w-[650px] lg:max-w-[700px]"
        showCloseButton={false}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}
