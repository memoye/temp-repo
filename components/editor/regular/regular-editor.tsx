"use client";

import { editorTheme } from "@/components/ui/editor/themes/editor-theme";
import { nodes } from "./nodes";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { Plugins } from "./plugins";
import { cn } from "@/lib/utils";
import type { RichTextEditorProps } from "../types";

export function RegularEditor({
  placeholder = "Start writing...",
  onChange,
  maxLength,
  showDelete = false,
  className,
  initialHtml = "",
  hasError,
  contentEditableClassName,
}: RichTextEditorProps) {
  const initialConfig = {
    namespace: "RegularEditor",
    theme: editorTheme,
    onError: (error: Error) => console.error(error),
    nodes,
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border",
        hasError ? "border-destructive!" : "border-input",
        className,
      )}
    >
      <LexicalComposer initialConfig={initialConfig}>
        <Plugins
          placeholder={placeholder}
          contentEditableClassName={cn(
            "min-h-[200px] p-4 text-sm focus:outline-none",
            contentEditableClassName,
          )}
          maxLength={maxLength}
          showDelete={showDelete}
          hideToolbar={false}
          showHelp={true}
          onChange={onChange}
          initialHtml={initialHtml} // Pass initialHtml to Plugins
        />
      </LexicalComposer>
    </div>
  );
}
