"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  X,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Eraser,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Link,
  Type,
  Palette,
  Highlighter,
  Subscript,
  Superscript,
  Undo,
  Redo,
  TypeOutline,
  XIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useToolbarContext } from "@/context/editor/toolbar-context";
import { DialogProps } from "@radix-ui/react-dialog";
import { useState } from "react";

interface HelpItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  shortcut?: string;
}

function HelpItem({ icon, title, description, shortcut }: HelpItemProps) {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-base font-semibold text-foreground">{title}</span>
          {shortcut && (
            <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
              {shortcut}
            </code>
          )}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function HelpSlide({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 px-4 md:px-6">
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
        <div className="mx-4 mt-2 h-1 w-16 rounded-full bg-primary md:mx-6" />
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-4">{children}</div>
    </div>
  );
}

const helpSections = [
  {
    title: "Basic Formatting",
    content: (
      <>
        <HelpItem
          icon={<Bold className="h-5 w-5" />}
          title="Bold"
          description="Make selected text bold and emphasis important content."
          shortcut="Ctrl/Cmd + B"
        />
        <HelpItem
          icon={<Italic className="h-5 w-5" />}
          title="Italic"
          description="Italicize selected text for emphasis or stylistic purposes."
          shortcut="Ctrl/Cmd + I"
        />
        <HelpItem
          icon={<Underline className="h-5 w-5" />}
          title="Underline"
          description="Add underline formatting to selected text."
          shortcut="Ctrl/Cmd + U"
        />
        <HelpItem
          icon={<Strikethrough className="h-5 w-5" />}
          title="Strikethrough"
          description="Cross out text to show deletions or completed items."
        />
        <HelpItem
          icon={<Code className="h-5 w-5" />}
          title="Inline Code"
          description="Format text as code with monospace font and background."
        />
      </>
    ),
  },
  {
    title: "Block Formats & Structure",
    content: (
      <>
        <HelpItem
          icon={<TypeOutline className="h-5 w-5" />}
          title="Title"
          description="Create the main title for your document or section (largest heading size)."
        />
        <HelpItem
          icon={<Type className="h-5 w-5" />}
          title="Heading"
          description="Create section headings to organize your content into clear sections."
        />
        <HelpItem
          icon={<Type className="h-4 w-4" />}
          title="Subheading"
          description="Create subsection headings for detailed organization within sections."
        />
        <HelpItem
          icon={<List className="h-5 w-5" />}
          title="Bulleted Points"
          description="Create unordered lists. Type '-' or '*' followed by space to auto-create."
        />
        <HelpItem
          icon={<ListOrdered className="h-5 w-5" />}
          title="Numbered List"
          description="Create ordered lists. Type '1.' followed by space to auto-create."
        />
        <HelpItem
          icon={<CheckSquare className="h-5 w-5" />}
          title="Checklist"
          description="Create interactive checkboxes for task lists and to-dos."
        />
        <HelpItem
          icon={<Quote className="h-5 w-5" />}
          title="Quote"
          description="Format text as a blockquote. Type '>' followed by space to auto-create."
        />
      </>
    ),
  },
  {
    title: "Links & Text Styling",
    content: (
      <>
        <HelpItem
          icon={<Link className="h-5 w-5" />}
          title="Insert Link"
          description="Convert selected text into a clickable link. A floating editor will appear for URL input."
        />
        <HelpItem
          icon={<Link className="h-5 w-5" />}
          title="Auto-Link"
          description="URLs (https://example.com) and email addresses automatically become clickable links."
        />
        <HelpItem
          icon={<Type className="h-5 w-5" />}
          title="Font Size"
          description="Change the size of selected text using the font size dropdown."
        />
        <HelpItem
          icon={<Palette className="h-5 w-5" />}
          title="Text Color"
          description="Change the color of selected text using the color picker."
        />
        <HelpItem
          icon={<Highlighter className="h-5 w-5" />}
          title="Highlight Color"
          description="Add background color highlighting to selected text."
        />
        <HelpItem
          icon={<Subscript className="h-5 w-5" />}
          title="Subscript"
          description="Format text as subscript (e.g., H₂O for chemical formulas)."
        />
        <HelpItem
          icon={<Superscript className="h-5 w-5" />}
          title="Superscript"
          description="Format text as superscript (e.g., E=mc² for mathematical expressions)."
        />
      </>
    ),
  },
  {
    title: "Actions & Features",
    content: (
      <>
        <HelpItem
          icon={<Undo className="h-5 w-5" />}
          title="Undo"
          description="Reverse the last action or change made to the document."
          shortcut="Ctrl/Cmd + Z"
        />
        <HelpItem
          icon={<Redo className="h-5 w-5" />}
          title="Redo"
          description="Restore a previously undone action."
          shortcut="Ctrl/Cmd + Y"
        />
        <HelpItem
          icon={<Eraser className="h-5 w-5" />}
          title="Clear Formatting"
          description="Remove all formatting from selected text, returning to plain style."
        />
        {/* <div className="mt-6 space-y-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 p-6">
          <div>
            <h4 className="mb-2 text-base font-semibold text-foreground">Character Limit</h4>
            <p className="text-sm text-muted-foreground">
              When enabled, a character counter displays at the bottom showing remaining
              characters.
            </p>
          </div>
          <div>
            <h4 className="mb-2 text-base font-semibold text-foreground">HTML Output</h4>
            <p className="text-sm text-muted-foreground">
              The editor automatically generates clean HTML content accessible via the onChange
              prop.
            </p>
          </div>
        </div> */}
      </>
    ),
  },
];

export function HelpDialog({
  open,
  onOpenChange,
  defaultOpen,
}: Pick<DialogProps, "open" | "onOpenChange" | "defaultOpen">) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % helpSections.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + helpSections.length) % helpSections.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  return (
    <Dialog defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="h-[80vh] max-h-[600px] w-[90vw] max-w-2xl p-0"
      >
        <DialogHeader className="flex-row items-center justify-between border-b px-6 py-4">
          <div>
            <DialogTitle className="text-xl">Editor Help & Shortcuts</DialogTitle>
            <DialogDescription className="mt-1">
              Learn how to use the rich text editor effectively
            </DialogDescription>
          </div>
          <DialogClose className="rounded-md p-2 hover:bg-muted">
            <XIcon className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="relative flex-1 overflow-hidden">
          {/* Slides container */}
          <div className="absolute top-4 right-4 z-10 flex -translate-y-4 items-center gap-2">
            <button
              onClick={prevSlide}
              className="z-10 rounded-full bg-background/80 p-2 shadow-lg backdrop-blur-sm transition-all hover:bg-background hover:shadow-xl"
              disabled={currentSlide === 0}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              onClick={nextSlide}
              className="z-10 rounded-full bg-background/80 p-2 shadow-lg backdrop-blur-sm transition-all hover:bg-background hover:shadow-xl"
              disabled={currentSlide === helpSections.length - 1}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div
            className="flex h-full transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {helpSections.map((section, index) => (
              <div key={index} className="w-full flex-shrink-0">
                <HelpSlide title={section.title}>{section.content}</HelpSlide>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation dots */}
        <div className="flex items-center justify-center gap-2 border-t px-6 py-4">
          {helpSections.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "w-8 bg-primary"
                  : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              }`}
            />
          ))}
          <div className="ml-4 text-xs text-muted-foreground">
            {currentSlide + 1} of {helpSections.length}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
