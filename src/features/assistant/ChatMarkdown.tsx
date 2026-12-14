import { Fragment, type ReactNode } from "react";

const INLINE_PATTERN = /(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`)/g;

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE_PATTERN).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={index}>{part.slice(1, -1)}</code>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

type MarkdownBlock = { kind: "paragraph"; text: string } | { kind: "heading"; text: string } | { kind: "list"; ordered: boolean; items: string[] };

const LIST_ITEM = /^\s*([-*]|\d+[.)])\s+/;

function blocksOf(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  for (const line of markdown.split("\n")) {
    const trimmed = line.trim();
    const previous = blocks.at(-1);
    if (!trimmed) {
      blocks.push({ kind: "paragraph", text: "" });
    } else if (/^#{1,4}\s/.test(trimmed)) {
      blocks.push({ kind: "heading", text: trimmed.replace(/^#{1,4}\s/, "") });
    } else if (LIST_ITEM.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const item = line.replace(LIST_ITEM, "");
      if (previous?.kind === "list" && previous.ordered === ordered) previous.items.push(item);
      else blocks.push({ kind: "list", ordered, items: [item] });
    } else if (previous?.kind === "paragraph" && previous.text) {
      previous.text = `${previous.text}\n${trimmed}`;
    } else {
      blocks.push({ kind: "paragraph", text: trimmed });
    }
  }
  return blocks.filter((block) => block.kind !== "paragraph" || block.text);
}

function renderParagraph(text: string, key: number): ReactNode {
  const lines = text.split("\n");
  return (
    <p key={key}>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {renderInline(line)}
          {index < lines.length - 1 ? <br /> : null}
        </Fragment>
      ))}
    </p>
  );
}

export function ChatMarkdown({ content }: { content: string }) {
  return (
    <div className="chat-markdown">
      {blocksOf(content).map((block, index) => {
        if (block.kind === "heading") return <h4 key={index}>{renderInline(block.text)}</h4>;
        if (block.kind === "paragraph") return renderParagraph(block.text, index);
        const ListTag = block.ordered ? "ol" : "ul";
        return (
          <ListTag key={index}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInline(item)}</li>
            ))}
          </ListTag>
        );
      })}
    </div>
  );
}
