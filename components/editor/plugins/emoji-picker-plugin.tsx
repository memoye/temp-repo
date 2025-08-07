import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { SmilePlusIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerSearch,
} from "@/components/ui/emoji-picker";
import { INSERT_EMOJI_COMMAND } from "./emoji-plugin";

export function EmojiPickerPlugin() {
  const [editor] = useLexicalComposerContext();

  const onEmojiSelect = ({ emoji, label }: { emoji: string; label: string }) => {
    editor.dispatchCommand(INSERT_EMOJI_COMMAND, { emoji, label });
  };

  return (
    <div>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="rounded-md p-2 hover:bg-accent"
            aria-label="Insert emoji"
          >
            <SmilePlusIcon className="size-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-fit p-0">
          <EmojiPicker className="h-84" onEmojiSelect={onEmojiSelect}>
            <EmojiPickerSearch />
            <EmojiPickerContent />
            <EmojiPickerFooter />
          </EmojiPicker>
        </PopoverContent>
      </Popover>
    </div>
  );
}
