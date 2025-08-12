import {
  type Klass,
  type LexicalNode,
  type LexicalNodeReplacement,
  ParagraphNode,
  TextNode,
} from "lexical";
import { ListItemNode, ListNode } from "@lexical/list";
import { HashtagNode } from "@lexical/hashtag";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { LinkNode, AutoLinkNode } from "@lexical/link";
import { OverflowNode } from "@lexical/overflow";
import { EmojiNode } from "./emoji-node";
import { FigmaNode } from "./nodes/figma-node";
import { TweetNode } from "./nodes/tweet-node";
import { ImageNode } from "./nodes/image-node";
import { InlineImageNode } from "./nodes/inline-image-node";
import { YouTubeNode } from "./nodes/youtube-node";

export const nodes: ReadonlyArray<Klass<LexicalNode> | LexicalNodeReplacement> = [
  HeadingNode,
  ParagraphNode,
  TextNode,
  LinkNode,
  QuoteNode,
  ListNode,
  ListItemNode,
  HashtagNode,
  AutoLinkNode,
  OverflowNode,
  EmojiNode,
  FigmaNode,
  TweetNode,
  ImageNode,
  InlineImageNode,
  YouTubeNode,
];
