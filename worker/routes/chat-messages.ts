import { z } from "zod";

export const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(8000),
});

export const ConversationSchema = z
  .array(ChatMessageSchema)
  .min(1)
  .max(40)
  .refine((messages) => messages[0].role === "user" && messages[messages.length - 1].role === "user", {
    message: "A conversa deve começar e terminar com uma mensagem do usuário.",
  });

export type Conversation = z.infer<typeof ConversationSchema>;
