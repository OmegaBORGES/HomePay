export function errorMessageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Algo deu errado. Tente novamente.";
}
