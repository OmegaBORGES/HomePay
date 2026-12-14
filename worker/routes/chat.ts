import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { authenticate, type UserSupabaseClient } from "../auth.ts";
import { CLAUDE_MODEL, REFUSAL_MESSAGE, SERVER_SIDE_FALLBACK_BETA, createClaudeClient, httpErrorFromClaude } from "../claude.ts";
import { buildPropertyContext } from "../context/property-context.ts";
import { logEvent, readJsonBody } from "../http.ts";
import { ASSISTANT_INSTRUCTIONS, NO_PROPERTY_CONTEXT, propertyContextBlock } from "../prompts/assistant-instructions.ts";
import { ConversationSchema, type Conversation } from "./chat-messages.ts";

const ChatRequestSchema = z.object({
  propertyId: z.uuid().nullable(),
  messages: ConversationSchema,
});

const STREAM_FAILURE_MESSAGE = "\n\n_A resposta foi interrompida. Tente novamente em instantes._";

async function contextTextFor(supabase: UserSupabaseClient, propertyId: string | null): Promise<string> {
  if (!propertyId) {
    return NO_PROPERTY_CONTEXT;
  }
  return propertyContextBlock(await buildPropertyContext(supabase, propertyId));
}

function startAssistantStream(client: Anthropic, contextText: string, messages: Conversation, signal: AbortSignal) {
  return client.beta.messages.stream(
    {
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      betas: [SERVER_SIDE_FALLBACK_BETA],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: [
        { type: "text", text: ASSISTANT_INSTRUCTIONS, cache_control: { type: "ephemeral" } },
        { type: "text", text: contextText },
      ],
      messages,
    },
    { signal },
  );
}

type AssistantStream = ReturnType<typeof startAssistantStream>;

function toTextStream(stream: AssistantStream): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      stream.on("text", (delta) => controller.enqueue(encoder.encode(delta)));
      try {
        const finalMessage = await stream.finalMessage();
        if (finalMessage.stop_reason === "refusal") {
          controller.enqueue(encoder.encode(REFUSAL_MESSAGE));
        }
      } catch (error) {
        logEvent("chat_stream_failed", { message: error instanceof Error ? error.message : String(error) });
        controller.enqueue(encoder.encode(STREAM_FAILURE_MESSAGE));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });
}

export async function handleChat(request: Request, env: Env): Promise<Response> {
  const { supabase } = await authenticate(request, env);
  const body = await readJsonBody(request, ChatRequestSchema);
  const contextText = await contextTextFor(supabase, body.propertyId);
  try {
    const stream = startAssistantStream(createClaudeClient(env), contextText, body.messages, request.signal);
    const textStream = toTextStream(stream);
    await stream.withResponse();
    return new Response(textStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    throw httpErrorFromClaude(error, "chat");
  }
}
