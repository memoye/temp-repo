import {
  // Heading1Icon,
  // CodeIcon,
  // Heading1Icon,
  // Heading2Icon,
  // Heading3Icon,
  // Heading4Icon,
  // Heading5Icon,
  // Heading6Icon,
  ListIcon,
  ListOrderedIcon,
  ListTodoIcon,
  QuoteIcon,
  TextIcon,
  TypeOutlineIcon,
  TypeIcon,
} from "lucide-react";

export const blockTypeToBlockName: Record<string, { label: string; icon: React.ReactNode }> = {
  paragraph: {
    label: "Normal",
    icon: <TextIcon className="size-4" />,
  },
  // h1: {
  //   label: "Heading 1",
  //   icon: <Heading1Icon className="size-4" />,
  // },
  h2: {
    label: "Title",
    icon: <TypeOutlineIcon className="size-4" />,
  },
  h3: {
    label: "Heading",
    icon: <TypeIcon className="size-4" />,
  },
  h4: {
    label: "Subheading",
    icon: <TypeIcon className="size-3" />,
  },
  // h5: {
  //   label: "Heading 5",
  //   icon: <Heading5Icon className="size-4" />,
  // },
  // h6: {
  //   label: "Heading 6",
  //   icon: <Heading6Icon className="size-4" />,
  // },
  number: {
    label: "Numbered List",
    icon: <ListOrderedIcon className="size-4" />,
  },
  bullet: {
    label: "Bullet Points",
    icon: <ListIcon className="size-4" />,
  },
  check: {
    label: "Checklist",
    icon: <ListTodoIcon className="size-4" />,
  },
  // code: {
  //   label: "Code Block",
  //   icon: <CodeIcon className="size-4" />,
  // },
  quote: {
    label: "Quote",
    icon: <QuoteIcon className="size-4" />,
  },
};
