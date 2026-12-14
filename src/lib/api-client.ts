import { supabase } from "./supabase.ts";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function authorizedHeaders(): Promise<HeadersInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new ApiError(401, "Faça login para continuar.");
  }
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const message =
    body && typeof body === "object" && "error" in body && typeof body.error === "string"
      ? body.error
      : "Não foi possível concluir a solicitação.";
  return new ApiError(response.status, message);
}

async function post(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  const response = await fetch(path, {
    method: "POST",
    headers: await authorizedHeaders(),
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  return response;
}

export async function postJson<ResponseBody>(path: string, body: unknown): Promise<ResponseBody> {
  const response = await post(path, body);
  return (await response.json()) as ResponseBody;
}

export async function postForTextStream(
  path: string,
  body: unknown,
  onText: (accumulated: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const response = await post(path, body, signal);
  if (!response.body) {
    throw new ApiError(502, "Resposta vazia do servidor.");
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let accumulated = "";
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    accumulated += chunk.value;
    onText(accumulated);
  }
  return accumulated;
}
