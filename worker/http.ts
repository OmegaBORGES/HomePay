import type { z } from "zod";

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export function errorResponse(message: string, status: number): Response {
  return jsonResponse({ error: message }, status);
}

export function logEvent(event: string, fields: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ event, ...fields }));
}

export async function readJsonBody<Schema extends z.ZodType>(request: Request, schema: Schema): Promise<z.infer<Schema>> {
  const rawBody: unknown = await request.json().catch(() => null);
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    throw new HttpError(400, "Requisição inválida.");
  }
  return parsed.data;
}

export function responseFromError(error: unknown): Response {
  if (error instanceof HttpError) {
    return errorResponse(error.message, error.status);
  }
  logEvent("unhandled_error", { message: error instanceof Error ? error.message : String(error) });
  return errorResponse("Erro inesperado no servidor.", 500);
}
