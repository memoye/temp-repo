import * as React from "react";
import { $applyNodeReplacement, NodeKey, SerializedLexicalNode, Spread } from "lexical";
import { DecoratorNode } from "lexical";

export type SerializedEmojiNode = Spread<
  {
    emoji: string;
    label: string;
  },
  SerializedLexicalNode
>;

export class EmojiNode extends DecoratorNode<React.JSX.Element> {
  __emoji: string;
  __label: string;

  static getType(): string {
    return "emoji";
  }

  static clone(node: EmojiNode): EmojiNode {
    return new EmojiNode(node.__emoji, node.__label, node.__key);
  }

  constructor(emoji: string, label: string, key?: NodeKey) {
    super(key);
    this.__emoji = emoji;
    this.__label = label;
  }

  createDOM(): HTMLElement {
    const span = document.createElement("span");
    span.textContent = this.__emoji;
    const srOnly = document.createElement("span");
    srOnly.className = "sr-only";
    srOnly.textContent = this.__label;
    span.appendChild(srOnly);
    return span;
  }

  updateDOM(): false {
    return false;
  }

  decorate(): React.JSX.Element {
    return <></>;
  }

  exportJSON(): SerializedEmojiNode {
    return {
      type: "emoji",
      emoji: this.__emoji,
      label: this.__label,
      version: 1,
    };
  }

  static importJSON(serializedNode: SerializedEmojiNode): EmojiNode {
    return new EmojiNode(serializedNode.emoji, serializedNode.label);
  }
}

export function $createEmojiNode(emoji: string, label: string): EmojiNode {
  return $applyNodeReplacement(new EmojiNode(emoji, label));
}
