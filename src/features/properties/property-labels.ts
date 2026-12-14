import type { CorrectionIndex, PropertyKind, PropertyOwnership, PropertyStage } from "@shared/database.types.ts";

export const PROPERTY_KIND_LABELS: Record<PropertyKind, string> = {
  apartamento: "Apartamento",
  casa: "Casa",
  outro: "Outro",
};

export const PROPERTY_STAGE_LABELS: Record<PropertyStage, string> = {
  pesquisando: "Pesquisando",
  na_planta: "Na planta",
  em_obras: "Em obras",
  pronto: "Pronto / morando",
  quitado: "Quitado",
};

export const PROPERTY_OWNERSHIP_LABELS: Record<PropertyOwnership, string> = {
  individual: "Só eu",
  casal: "Casal",
  grupo: "Família ou grupo",
};

export const CORRECTION_INDEX_LABELS: Record<CorrectionIndex, string> = {
  INCC: "INCC (obra)",
  IPCA: "IPCA",
  IGPM: "IGP-M",
  TR: "TR",
  NENHUM: "Sem correção",
};

export function optionsOf<Key extends string>(labels: Record<Key, string>): { value: Key; label: string }[] {
  return (Object.entries(labels) as [Key, string][]).map(([value, label]) => ({ value, label }));
}
