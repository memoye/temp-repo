"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMount } from "./use-mount";

export function useBack(fallback?: string, replace = false) {
  const router = useRouter();
  const { data: session } = useSession();
  const [canGoBack, setCanGoBack] = useState(false);

  useMount(() => setCanGoBack(window.history.length > 1));

  function goBack() {
    const referrer = document.referrer;
    const currentOrigin = window.location.origin;

    if (referrer && referrer.startsWith(currentOrigin) && canGoBack) {
      // Same origin, safe to go back
      router.back();
    } else {
      // Different origin or no referrer, use fallback
      let redirectTo = fallback;

      if (!redirectTo) {
        // Default fallback logic
        if (session) {
          redirectTo = "/dashboard";
        } else {
          redirectTo = "/";
        }
      }

      if (replace) router.replace(redirectTo);
      router.push(redirectTo);
    }
  }

  return goBack;
}
