"use client";

import { editorTheme } from "@/components/editor/themes/editor-theme";
import { nodes } from "../nodes";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { cn } from "@/lib/utils";
import type { RichTextEditorProps } from "../types";
import { Plugins } from "./plugins";

export function CommentEditor({
  placeholder = "Start writing...",
  onChange,
  maxLength,
  showDelete = false,
  className,
  initialHtml = "",
  contentEditableClassName,
}: RichTextEditorProps) {
  const initialConfig = {
    namespace: "CommentEditor",
    theme: editorTheme,
    onError: (error: Error) => console.error(error),
    nodes,
  };

  return (
    <div className={cn(className)}>
      <LexicalComposer initialConfig={initialConfig}>
        <Plugins
          placeholder={placeholder}
          contentEditableClassName={cn(
            "max-h-[250px] min-h-[50px] p-4 text-sm focus:outline-none",
            contentEditableClassName,
          )}
          maxLength={maxLength}
          showDelete={showDelete}
          showHelp={true}
          onChange={onChange}
          initialHtml={initialHtml} // Pass initialHtml to Plugins
        />
      </LexicalComposer>
    </div>
  );
}
