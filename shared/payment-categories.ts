export const PAYMENT_CATEGORIES = [
  "sinal",
  "mensal",
  "balao",
  "chaves",
  "pos_chave",
  "financiamento",
  "amortizacao",
  "itbi",
  "cartorio",
  "taxas",
  "reforma",
  "moveis",
  "condominio",
  "iptu",
  "outro",
] as const;

export type PaymentCategory = (typeof PAYMENT_CATEGORIES)[number];

export const PAYMENT_CATEGORY_LABELS: Record<PaymentCategory, string> = {
  sinal: "Sinal / ato",
  mensal: "Parcela mensal da entrada",
  balao: "Balão (intermediária)",
  chaves: "Parcela das chaves",
  pos_chave: "Pós-chave",
  financiamento: "Parcela do financiamento",
  amortizacao: "Amortização extra",
  itbi: "ITBI",
  cartorio: "Cartório (escritura/registro)",
  taxas: "Taxas e avaliações",
  reforma: "Reforma e acabamento",
  moveis: "Móveis e eletros",
  condominio: "Condomínio",
  iptu: "IPTU",
  outro: "Outros",
};

export const PLAN_ITEM_KINDS = ["sinal", "mensal", "balao", "chaves", "pos_chave", "outro"] as const;

export type PlanItemKind = (typeof PLAN_ITEM_KINDS)[number];

export const PLAN_ITEM_KIND_LABELS: Record<PlanItemKind, string> = {
  sinal: "Sinal / ato",
  mensal: "Mensais da entrada",
  balao: "Balões (intermediárias)",
  chaves: "Parcela das chaves",
  pos_chave: "Pós-chave",
  outro: "Outro",
};

export function isAcquisitionCategory(category: PaymentCategory): boolean {
  return ["sinal", "mensal", "balao", "chaves", "pos_chave", "financiamento", "amortizacao"].includes(category);
}
