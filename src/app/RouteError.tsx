import { isRouteErrorResponse, useRouteError } from "react-router";
import { ButtonLink } from "@/components/ui/Button.tsx";

function describeRouteError(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    return error.status === 404 ? "Página não encontrada." : error.statusText;
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export function RouteError() {
  const error = useRouteError();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Ops! Algo saiu do lugar.</h1>
      <p className="text-stone-500">{describeRouteError(error)}</p>
      <ButtonLink to="/">Voltar ao início</ButtonLink>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-stone-500">O endereço que você abriu não existe ou foi movido.</p>
      <ButtonLink to="/">Voltar ao início</ButtonLink>
    </div>
  );
}
