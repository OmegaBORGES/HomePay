import { createClient } from "@supabase/supabase-js";
import type { Database } from "@shared/database.types.ts";
import { APP_ENV } from "./env.ts";

const FALLBACK_URL = "https://supabase-nao-configurado.invalid";
const FALLBACK_KEY = "chave-nao-configurada-chave-nao-configurada";

export const supabase = createClient<Database>(
  APP_ENV.isSupabaseConfigured ? APP_ENV.supabaseUrl : FALLBACK_URL,
  APP_ENV.isSupabaseConfigured ? APP_ENV.supabaseAnonKey : FALLBACK_KEY,
);

export function unwrap<Value>(result: { data: Value; error: { message: string } | null }): NonNullable<Value> {
  if (result.error) {
    throw new Error(result.error.message);
  }
  const value = result.data;
  if (value === null || value === undefined) {
    throw new Error("Registro não encontrado.");
  }
  return value;
}

export function ensureSuccess(result: { error: { message: string } | null }): void {
  if (result.error) {
    throw new Error(result.error.message);
  }
}
