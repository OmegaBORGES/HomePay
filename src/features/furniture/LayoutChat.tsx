import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { postJson } from "@/lib/api-client.ts";
import { conversationForApi, useAppendChatMessages, useChatHistory, type ChatScope } from "@/features/assistant/chat-queries.ts";
import { ChatThread, type DisplayedTurn } from "@/features/assistant/ChatThread.tsx";
import type { PlacedFurniture } from "@shared/floor-plan.ts";
import { useCreateLayout } from "./layout-queries.ts";

type LayoutSuggestion = {
  reply: string;
  createsNewLayout: boolean;
  layoutName: string;
  items: PlacedFurniture[];
};

type LayoutChatProps = {
  propertyId: string;
  floorPlanId: string;
  baseLayoutId: string | null;
  canEdit: boolean;
  onOpenLayout: (layoutId: string) => void;
};

const EXAMPLE_REQUESTS = [
  "Quero um sofá de 3 lugares de frente para a TV e uma mesa de jantar para 4 pessoas.",
  "No quarto principal, cama queen, duas mesas de cabeceira e um guarda-roupa.",
  "Transforme o quarto 2 em home office com escrivaninha e estante.",
];

export function LayoutChat({ propertyId, floorPlanId, baseLayoutId, canEdit, onOpenLayout }: LayoutChatProps) {
  const scope: ChatScope = { channel: "moveis", propertyId, floorPlanId };
  const history = useChatHistory(scope);
  const appendMessages = useAppendChatMessages(scope);
  const createLayout = useCreateLayout(floorPlanId);
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  const persistedTurns: DisplayedTurn[] = (history.data ?? []).map((row) => ({
    key: row.id,
    role: row.role,
    content: row.content,
    footer: row.layout_id ? (
      <Button size="sm" variant="secondary" className="mt-2" onClick={() => onOpenLayout(row.layout_id as string)}>
        Abrir layout gerado
      </Button>
    ) : undefined,
  }));
  const turns = pendingUserMessage ? [...persistedTurns, { key: "pending-user", role: "user" as const, content: pendingUserMessage }] : persistedTurns;

  const createSuggestedLayout = async (suggestion: LayoutSuggestion, request: string): Promise<string | null> => {
    if (!suggestion.createsNewLayout || suggestion.items.length === 0) return null;
    const layout = await createLayout.mutateAsync({ name: suggestion.layoutName, source: "assistente", requestSummary: request.slice(0, 500), items: suggestion.items });
    return layout.id;
  };

  const send = async (message: string) => {
    setRequestError(null);
    setPendingUserMessage(message);
    try {
      const messages = conversationForApi(history.data ?? [], message);
      const suggestion = await postJson<LayoutSuggestion>("/api/layouts/suggest", { floorPlanId, baseLayoutId, messages });
      const layoutId = await createSuggestedLayout(suggestion, message);
      await appendMessages.mutateAsync([
        { role: "user", content: message },
        { role: "assistant", content: suggestion.reply, layoutId },
      ]);
      if (layoutId) onOpenLayout(layoutId);
    } catch (error) {
      setRequestError(errorMessageOf(error));
    } finally {
      setPendingUserMessage(null);
    }
  };

  return (
    <div className="flex h-[560px] flex-col gap-3">
      {requestError ? <Alert tone="error">{requestError}</Alert> : null}
      <ChatThread
        className="flex-1"
        turns={turns}
        pendingReply={pendingUserMessage ? "" : null}
        isBusy={pendingUserMessage !== null}
        disabled={!canEdit}
        placeholder={canEdit ? "Descreva os móveis que você quer e onde..." : "Somente quem pode editar usa o assistente de móveis."}
        onSend={(message) => void send(message)}
        emptyState={
          <div className="flex max-w-sm flex-col gap-2 text-center text-sm text-stone-500">
            <Sparkles className="mx-auto size-6 text-accent-500" />
            <p>Conte o que você quer em cada cômodo. O assistente pergunta o que faltar e gera um novo layout sobre a sua planta.</p>
            <ul className="mt-2 flex flex-col gap-1 text-left text-xs">
              {EXAMPLE_REQUESTS.map((example) => (
                <li key={example} className="rounded-lg bg-white px-2 py-1">
                  “{example}”
                </li>
              ))}
            </ul>
          </div>
        }
      />
    </div>
  );
}
