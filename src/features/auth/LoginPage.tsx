import { zodResolver } from "@hookform/resolvers/zod";
import { Home } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, TextInput } from "@/components/ui/form-controls.tsx";
import { supabase } from "@/lib/supabase.ts";
import { useAuth } from "./auth-context.ts";

type AuthMode = "entrar" | "criar-conta" | "link-magico";

const CredentialsSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string(),
});

type Credentials = z.infer<typeof CredentialsSchema>;

const MODE_LABELS: Record<AuthMode, string> = {
  entrar: "Entrar",
  "criar-conta": "Criar conta",
  "link-magico": "Link por e-mail",
};

async function submitCredentials(mode: AuthMode, credentials: Credentials): Promise<string | null> {
  const emailRedirectTo = `${window.location.origin}/imoveis`;
  if (mode === "link-magico") {
    const { error } = await supabase.auth.signInWithOtp({ email: credentials.email, options: { emailRedirectTo } });
    if (error) throw error;
    return "Enviamos um link de acesso para o seu e-mail.";
  }
  if (credentials.password.length < 8) {
    throw new Error("A senha precisa ter pelo menos 8 caracteres.");
  }
  if (mode === "criar-conta") {
    const { error } = await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo } });
    if (error) throw error;
    return "Conta criada! Confirme o cadastro pelo link enviado ao seu e-mail.";
  }
  const { error } = await supabase.auth.signInWithPassword(credentials);
  if (error) throw new Error("E-mail ou senha incorretos.");
  return null;
}

export function LoginPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState<AuthMode>("entrar");
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const form = useForm<Credentials>({ resolver: zodResolver(CredentialsSchema), defaultValues: { email: "", password: "" } });
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/imoveis";

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = form.handleSubmit(async (credentials) => {
    setFeedback(null);
    try {
      const message = await submitCredentials(mode, credentials);
      if (message) setFeedback({ tone: "success", message });
    } catch (error) {
      setFeedback({ tone: "error", message: errorMessageOf(error) });
    }
  });

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 py-10">
      <div className="text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-brand-700 text-white">
          <Home className="size-6" />
        </div>
        <h1 className="text-2xl font-semibold">Bem-vindo ao HomeKey</h1>
        <p className="mt-1 text-sm text-stone-500">Seu imóvel organizado do primeiro passo até a mudança.</p>
      </div>
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div role="tablist" className="mb-5 grid grid-cols-3 gap-1 rounded-lg bg-stone-100 p-1 text-sm">
          {(Object.keys(MODE_LABELS) as AuthMode[]).map((option) => (
            <button
              key={option}
              role="tab"
              type="button"
              aria-selected={mode === option}
              onClick={() => setMode(option)}
              className={`rounded-md px-2 py-1.5 font-medium ${mode === option ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"}`}
            >
              {MODE_LABELS[option]}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <Field label="E-mail" htmlFor="email" error={form.formState.errors.email?.message}>
            <TextInput id="email" type="email" autoComplete="email" {...form.register("email")} />
          </Field>
          {mode !== "link-magico" ? (
            <Field label="Senha" htmlFor="password" hint={mode === "criar-conta" ? "Mínimo de 8 caracteres." : undefined}>
              <TextInput
                id="password"
                type="password"
                autoComplete={mode === "criar-conta" ? "new-password" : "current-password"}
                {...form.register("password")}
              />
            </Field>
          ) : null}
          {feedback ? <Alert tone={feedback.tone}>{feedback.message}</Alert> : null}
          <Button type="submit" isLoading={form.formState.isSubmitting}>
            {mode === "link-magico" ? "Enviar link" : MODE_LABELS[mode]}
          </Button>
        </form>
      </div>
    </div>
  );
}
