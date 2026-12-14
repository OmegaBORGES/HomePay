import clsx from "clsx";
import { Home, LogOut } from "lucide-react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { Button, ButtonLink } from "@/components/ui/Button.tsx";
import { useAuth } from "@/features/auth/auth-context.ts";

const NAVIGATION = [
  { to: "/aprender", label: "Aprender" },
  { to: "/simuladores/financiamento", label: "Simular financiamento" },
  { to: "/simuladores/minha-casa-minha-vida", label: "Minha Casa Minha Vida" },
  { to: "/imoveis", label: "Meus imóveis" },
  { to: "/assistente", label: "Assistente" },
];

function navLinkClasses({ isActive }: { isActive: boolean }): string {
  return clsx(
    "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
    isActive ? "bg-brand-50 text-brand-800" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
  );
}

function AccountArea() {
  const { user, signOut } = useAuth();
  if (!user) {
    return (
      <ButtonLink to="/entrar" size="sm">
        Entrar
      </ButtonLink>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-48 truncate text-sm text-stone-500 md:inline">{user.email}</span>
      <Button variant="ghost" size="sm" icon={<LogOut className="size-4" />} onClick={() => void signOut()}>
        Sair
      </Button>
    </div>
  );
}

export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold text-stone-900">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Home className="size-4" />
            </span>
            HomeKey
          </Link>
          <nav aria-label="Principal" className="flex flex-1 gap-1 overflow-x-auto">
            {NAVIGATION.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClasses}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <AccountArea />
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-stone-500">
          HomeKey é uma ferramenta educativa e de organização. Valores de programas, taxas e impostos mudam com frequência:
          confirme sempre com o banco, a Caixa, a prefeitura e o cartório antes de decidir.
        </div>
      </footer>
      <ScrollRestoration getKey={(location) => location.pathname} />
    </div>
  );
}
