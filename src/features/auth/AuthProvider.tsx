import type { Session } from "@supabase/supabase-js";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { APP_ENV } from "@/lib/env.ts";
import { supabase } from "@/lib/supabase.ts";
import { AuthContext, type AuthContextValue } from "./auth-context.ts";

type SessionState = { session: Session | null; isLoading: boolean };

async function acceptPendingInvites(queryClient: QueryClient): Promise<void> {
  const { data } = await supabase.rpc("accept_property_invites");
  if (data && data > 0) {
    await queryClient.invalidateQueries({ queryKey: ["properties"] });
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<SessionState>({ session: null, isLoading: APP_ENV.isSupabaseConfigured });

  useEffect(() => {
    if (!APP_ENV.isSupabaseConfigured) {
      return;
    }
    void supabase.auth.getSession().then(({ data }) => setState({ session: data.session, isLoading: false }));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setState({ session, isLoading: false });
      if (event === "SIGNED_IN") {
        setTimeout(() => void acceptPendingInvites(queryClient), 0);
      }
      if (event === "SIGNED_OUT") {
        queryClient.clear();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session: state.session, user: state.session?.user ?? null, isLoading: state.isLoading, signOut }),
    [state, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
