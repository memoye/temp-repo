"use client";

import { useState } from "react";
import { RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export function RefreshButton({ tab }: { tab: "firm" | "personal" }) {
  const qc = useQueryClient();
  const [refetching, setRefetching] = useState(false);

  function handleRefresh() {
    setRefetching(true);
    qc.invalidateQueries({ queryKey: ["schedules", "events", tab] }).finally(() =>
      setRefetching(false),
    );
  }

  return (
    <Button
      onClick={handleRefresh}
      size="icon"
      variant="ghost"
      title="Refresh Calendar"
      disabled={refetching}
    >
      <RefreshCwIcon className={cn("size-4", refetching && "animate-spin")} />
    </Button>
  );
}
