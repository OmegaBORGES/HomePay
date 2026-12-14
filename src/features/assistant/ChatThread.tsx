import clsx from "clsx";
import { Bot, SendHorizontal, Square, User } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Spinner } from "@/components/ui/feedback.tsx";
import { TextArea } from "@/components/ui/form-controls.tsx";
import type { ChatTurn } from "./chat-queries.ts";
import { ChatMarkdown } from "./ChatMarkdown.tsx";

export type DisplayedTurn = ChatTurn & { key: string; footer?: ReactNode };

type ChatThreadProps = {
  turns: DisplayedTurn[];
  pendingReply: string | null;
  isBusy: boolean;
  placeholder: string;
  emptyState: ReactNode;
  disabled?: boolean;
  onSend: (message: string) => void;
  onStop?: () => void;
  className?: string;
};

function TurnBubble({ turn }: { turn: DisplayedTurn }) {
  const isUser = turn.role === "user";
  return (
    <li className={clsx("flex gap-3", isUser && "flex-row-reverse")}>
      <span className={clsx("flex size-8 shrink-0 items-center justify-center rounded-full", isUser ? "bg-stone-200 text-stone-700" : "bg-brand-100 text-brand-800")}>
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>
      <div className={clsx("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm", isUser ? "bg-brand-700 text-white" : "border border-stone-200 bg-white text-stone-800")}>
        {isUser ? <p className="whitespace-pre-wrap">{turn.content}</p> : <ChatMarkdown content={turn.content} />}
        {turn.footer}
      </div>
    </li>
  );
}

export function ChatThread({ turns, pendingReply, isBusy, placeholder, emptyState, disabled, onSend, onStop, className }: ChatThreadProps) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns.length, pendingReply]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const message = draft.trim();
    if (!message || isBusy || disabled) return;
    onSend(message);
    setDraft("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) submit(event);
  };

  return (
    <div className={clsx("flex min-h-0 flex-col gap-3", className)}>
      <ol className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-xl bg-stone-50 p-4" aria-live="polite">
        {turns.length === 0 && pendingReply === null ? <li className="m-auto">{emptyState}</li> : null}
        {turns.map((turn) => (
          <TurnBubble key={turn.key} turn={turn} />
        ))}
        {pendingReply !== null ? (
          pendingReply ? (
            <TurnBubble turn={{ key: "pending", role: "assistant", content: pendingReply }} />
          ) : (
            <li className="flex items-center gap-2 text-sm text-stone-500">
              <Spinner className="size-4" /> Pensando...
            </li>
          )
        ) : null}
        <li ref={endRef} aria-hidden />
      </ol>
      <form onSubmit={submit} className="flex items-end gap-2">
        <TextArea
          value={draft}
          rows={2}
          maxLength={4000}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Mensagem"
          className="flex-1 resize-none"
        />
        {isBusy && onStop ? (
          <Button variant="secondary" icon={<Square className="size-4" />} onClick={onStop} aria-label="Parar resposta" />
        ) : (
          <Button type="submit" icon={<SendHorizontal className="size-4" />} disabled={!draft.trim() || isBusy || disabled} aria-label="Enviar" />
        )}
      </form>
    </div>
  );
}
