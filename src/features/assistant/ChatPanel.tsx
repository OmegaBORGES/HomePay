import { MessageCircleQuestion, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { Alert, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { useClearChatHistory, type ChatScope } from "./chat-queries.ts";
import { ChatThread, type DisplayedTurn } from "./ChatThread.tsx";
import { useChatStream } from "./use-chat-stream.ts";

type ChatPanelProps = {
  propertyId: string | null;
  suggestions: string[];
  intro: string;
};

export function ChatPanel({ propertyId, suggestions, intro }: ChatPanelProps) {
  const scope: ChatScope = { channel: "assistente", propertyId, floorPlanId: null };
  const chat = useChatStream(scope);
  const clearHistory = useClearChatHistory(scope);

  if (chat.history.isPending) return <LoadingState />;

  const persisted: DisplayedTurn[] = (chat.history.data ?? []).map((row) => ({ key: row.id, role: row.role, content: row.content }));
  const turns = chat.pendingUserMessage ? [...persisted, { key: "pending-user", role: "user" as const, content: chat.pendingUserMessage }] : persisted;

  return (
    <div className="flex h-[calc(100dvh-16rem)] min-h-[480px] flex-col gap-3">
      {chat.history.error ? <Alert tone="error">{errorMessageOf(chat.history.error)}</Alert> : null}
      {chat.streamError ? <Alert tone="error">{chat.streamError}</Alert> : null}
      {persisted.length > 0 ? (
        <Button
          variant="ghost"
          size="sm"
          className="self-end"
          icon={<Trash2 className="size-4" />}
          isLoading={clearHistory.isPending}
          onClick={() => window.confirm("Apagar o histórico desta conversa?") && clearHistory.mutate()}
        >
          Limpar conversa
        </Button>
      ) : null}
      <ChatThread
        className="flex-1"
        turns={turns}
        pendingReply={chat.streamedReply}
        isBusy={chat.isStreaming}
        placeholder="Pergunte sobre financiamento, entrada, FGTS, Minha Casa Minha Vida..."
        onSend={(message) => void chat.send(message)}
        onStop={chat.stop}
        emptyState={
          <div className="flex max-w-md flex-col gap-3 text-center text-sm text-stone-500">
            <MessageCircleQuestion className="mx-auto size-7 text-brand-600" />
            <p>{intro}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void chat.send(suggestion)}
                  className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-700 hover:border-brand-400 hover:bg-brand-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        }
      />
      <p className="text-xs text-stone-500">O assistente usa IA e pode errar. Confirme valores e regras com o banco, a Caixa ou um profissional antes de decidir.</p>
    </div>
  );
}
