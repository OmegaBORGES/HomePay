import Anthropic from "@anthropic-ai/sdk";
import { HttpError, logEvent } from "./http.ts";

export const CLAUDE_MODEL = "claude-opus-5-5";
export const SERVER_SIDE_FALLBACK_BETA = "server-side-fallback-2026-07-01";
export const REFUSAL_MESSAGE = "Não consigo ajudar com esse pedido. Tente reformular a pergunta.";

export function createClaudeClient(env: Env): Anthropic {
  if (!env.ANTHROPIC_API_KEY) {
    throw new HttpError(503, "O assistente ainda não foi configurado no servidor.");
  }
  return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
}

export function httpErrorFromClaude(error: unknown, operation: string): HttpError {
  if (error instanceof HttpError) {
    return error;
  }
  if (error instanceof Anthropic.RateLimitError) {
    logEvent("claude_rate_limited", { operation });
    return new HttpError(429, "Muitas solicitações ao assistente. Aguarde um instante e tente de novo.");
  }
  if (error instanceof Anthropic.AuthenticationError) {
    logEvent("claude_authentication_failed", { operation });
    return new HttpError(503, "O assistente está sem credenciais válidas no servidor.");
  }
  if (error instanceof Anthropic.APIError) {
    logEvent("claude_api_error", { operation, status: error.status, message: error.message });
    return new HttpError(502, "O assistente está indisponível no momento.");
  }
  logEvent("claude_unexpected_error", { operation, message: error instanceof Error ? error.message : String(error) });
  return new HttpError(502, "Não foi possível falar com o assistente.");
}
