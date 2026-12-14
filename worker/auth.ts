import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@shared/database.types.ts";
import { HttpError } from "./http.ts";

export type UserSupabaseClient = SupabaseClient<Database>;

export type AuthenticatedUser = {
  supabase: UserSupabaseClient;
  userId: string;
};

function bearerTokenOf(request: Request): string {
  const header = request.headers.get("Authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "Faça login para continuar.");
  }
  return token;
}

export async function authenticate(request: Request, env: Env): Promise<AuthenticatedUser> {
  const token = bearerTokenOf(request);
  const supabase = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw new HttpError(401, "Sessão expirada. Entre novamente.");
  }
  return { supabase, userId: data.user.id };
}
