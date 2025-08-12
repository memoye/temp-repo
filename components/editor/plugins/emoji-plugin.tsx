import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_EDITOR,
  createCommand,
} from "lexical";
import { useEffect } from "react";
import { $createEmojiNode, EmojiNode } from "../emoji-node";

export const INSERT_EMOJI_COMMAND = createCommand<{ emoji: string; label: string }>();

export function EmojiPlugin(): null {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (!editor.hasNodes([EmojiNode])) {
      throw new Error("EmojiPlugin: EmojiNode not registered on editor");
    }

    return editor.registerCommand(
      INSERT_EMOJI_COMMAND,
      (payload) => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          const emojiNode = $createEmojiNode(payload.emoji, payload.label);
          selection.insertNodes([emojiNode]);
        }
        return true;
      },
      COMMAND_PRIORITY_EDITOR,
    );
  }, [editor]);

  return null;
}
