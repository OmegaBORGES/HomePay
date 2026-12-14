import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { ChatChannel, ChatMessageRow, ChatRole } from "@shared/database.types.ts";

export type ChatScope = {
  channel: ChatChannel;
  propertyId: string | null;
  floorPlanId: string | null;
};

export type ChatTurn = { role: ChatRole; content: string };

export type NewChatMessage = ChatTurn & { layoutId?: string | null };

const HISTORY_LIMIT = 60;

export const chatKeys = {
  history: (scope: ChatScope) => ["chat", scope.channel, scope.propertyId, scope.floorPlanId] as const,
};

async function fetchHistory(scope: ChatScope): Promise<ChatMessageRow[]> {
  let query = supabase.from("chat_messages").select("*").eq("channel", scope.channel);
  query = scope.propertyId ? query.eq("property_id", scope.propertyId) : query.is("property_id", null);
  query = scope.floorPlanId ? query.eq("floor_plan_id", scope.floorPlanId) : query.is("floor_plan_id", null);
  const rows = unwrap(await query.order("created_at", { ascending: false }).limit(HISTORY_LIMIT));
  return rows.reverse();
}

export function useChatHistory(scope: ChatScope) {
  return useQuery({ queryKey: chatKeys.history(scope), queryFn: () => fetchHistory(scope) });
}

export function useAppendChatMessages(scope: ChatScope) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (messages: NewChatMessage[]) =>
      ensureSuccess(
        await supabase.from("chat_messages").insert(
          messages.map((message) => ({
            channel: scope.channel,
            property_id: scope.propertyId,
            floor_plan_id: scope.floorPlanId,
            role: message.role,
            content: message.content,
            layout_id: message.layoutId ?? null,
          })),
        ),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.history(scope) }),
  });
}

export function useClearChatHistory(scope: ChatScope) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      let query = supabase.from("chat_messages").delete().eq("channel", scope.channel);
      query = scope.propertyId ? query.eq("property_id", scope.propertyId) : query.is("property_id", null);
      query = scope.floorPlanId ? query.eq("floor_plan_id", scope.floorPlanId) : query.is("floor_plan_id", null);
      ensureSuccess(await query);
    },
    onSuccess: () => queryClient.setQueryData(chatKeys.history(scope), []),
  });
}

export function conversationForApi(history: ChatTurn[], nextUserMessage: string, maxMessages = 20): ChatTurn[] {
  const recent = [...history, { role: "user" as const, content: nextUserMessage }].slice(-maxMessages);
  const firstUserIndex = recent.findIndex((turn) => turn.role === "user");
  return recent.slice(firstUserIndex);
}
