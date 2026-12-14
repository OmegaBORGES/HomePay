import { useRef, useState } from "react";
import { errorMessageOf } from "@/lib/errors.ts";
import { postForTextStream } from "@/lib/api-client.ts";
import { conversationForApi, useAppendChatMessages, useChatHistory, type ChatScope } from "./chat-queries.ts";

const STOPPED_SUFFIX = "\n\n_Resposta interrompida._";

export function useChatStream(scope: ChatScope) {
  const history = useChatHistory(scope);
  const appendMessages = useAppendChatMessages(scope);
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);
  const [streamedReply, setStreamedReply] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const persistExchange = async (message: string, reply: string) => {
    if (reply.trim()) {
      await appendMessages.mutateAsync([
        { role: "user", content: message },
        { role: "assistant", content: reply },
      ]);
    }
  };

  const send = async (message: string) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setStreamError(null);
    setPendingUserMessage(message);
    setStreamedReply("");
    let reply = "";
    const onText = (accumulated: string) => {
      reply = accumulated;
      setStreamedReply(accumulated);
    };
    try {
      const messages = conversationForApi(history.data ?? [], message);
      await postForTextStream("/api/chat", { propertyId: scope.propertyId, messages }, onText, controller.signal);
      await persistExchange(message, reply);
    } catch (error) {
      const wasStopped = controller.signal.aborted;
      if (wasStopped) await persistExchange(message, reply ? `${reply}${STOPPED_SUFFIX}` : "").catch(() => undefined);
      else setStreamError(errorMessageOf(error));
    } finally {
      abortRef.current = null;
      setPendingUserMessage(null);
      setStreamedReply(null);
    }
  };

  return {
    history,
    pendingUserMessage,
    streamedReply,
    streamError,
    isStreaming: pendingUserMessage !== null,
    send,
    stop: () => abortRef.current?.abort(),
  };
}
