import { Navigate, Outlet, useLocation } from "react-router";
import { Alert, LoadingState } from "@/components/ui/feedback.tsx";
import { useAuth } from "@/features/auth/auth-context.ts";
import { APP_ENV } from "@/lib/env.ts";

function SupabaseSetupNotice() {
  return (
    <div className="mx-auto max-w-2xl py-10">
      <Alert tone="warning" title="Conecte o HomeKey ao Supabase">
        <p>
          Para cadastrar imóveis, pagamentos e plantas, crie um projeto no Supabase, aplique as migrações da pasta{" "}
          <code>supabase/migrations</code> e preencha <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no
          arquivo <code>.env.local</code>. O passo a passo está no README.
        </p>
        <p className="mt-2">Enquanto isso, os guias e simuladores já funcionam sem login.</p>
      </Alert>
    </div>
  );
}

export function RequireAuth() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (!APP_ENV.isSupabaseConfigured) {
    return <SupabaseSetupNotice />;
  }
  if (isLoading) {
    return <LoadingState />;
  }
  if (!user) {
    return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
