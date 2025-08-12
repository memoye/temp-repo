import * as React from "react";
import { sanitizeHTMLString } from "@/lib/utils";

export function RenderHTML({
  html,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "dangerouslySetInnerHTML"> & { html: string }) {
  const cleanHTML = sanitizeHTMLString(html);

  return (
    <div dangerouslySetInnerHTML={{ __html: cleanHTML }} className={className} {...props} />
  );
}
