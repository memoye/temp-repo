"use client";

import { Button } from "@/components/ui/button";

export function ReloadButton(props: Omit<React.ComponentProps<typeof Button>, "onClick">) {
  function handleRefresh() {
    if (typeof window !== "undefined") window.location.reload();
  }

  return <Button type="button" onClick={handleRefresh} {...props} />;
}
