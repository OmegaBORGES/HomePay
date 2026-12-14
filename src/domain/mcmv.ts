export type McmvBandId = "faixa-1" | "faixa-2" | "faixa-3" | "faixa-4";

export type McmvBand = {
  id: McmvBandId;
  label: string;
  minMonthlyIncome: number;
  maxMonthlyIncome: number;
  interestRangePercent: readonly [number, number];
  maxPropertyValue: number;
  maxSubsidy: number | null;
  highlights: readonly string[];
};

export const MCMV_REFERENCE = {
  legalBasis: "Portaria MCID nº 333/2026",
  referenceLabel: "abril de 2026",
  officialUrl: "https://www.gov.br/cidades/pt-br/assuntos/habitacao/minha-casa-minha-vida",
  caixaUrl: "https://www.caixa.gov.br/voce/habitacao/minha-casa-minha-vida/Paginas/default.aspx",
  maxTermMonths: 420,
} as const;

export const MCMV_BANDS: readonly McmvBand[] = [
  {
    id: "faixa-1",
    label: "Faixa 1",
    minMonthlyIncome: 0,
    maxMonthlyIncome: 3200,
    interestRangePercent: [4, 4.5],
    maxPropertyValue: 275_000,
    maxSubsidy: 55_000,
    highlights: [
      "Maior subsídio do programa: até R$ 55 mil (até R$ 65 mil na Região Norte).",
      "Teto do imóvel varia por município, de cerca de R$ 210 mil a R$ 275 mil.",
      "Também atende famílias em programas sociais e em situação de emergência.",
    ],
  },
  {
    id: "faixa-2",
    label: "Faixa 2",
    minMonthlyIncome: 3200.01,
    maxMonthlyIncome: 5000,
    interestRangePercent: [4.75, 7],
    maxPropertyValue: 275_000,
    maxSubsidy: 55_000,
    highlights: [
      "Subsídio diminui conforme a renda aumenta.",
      "Teto do imóvel varia por município, de cerca de R$ 210 mil a R$ 275 mil.",
    ],
  },
  {
    id: "faixa-3",
    label: "Faixa 3",
    minMonthlyIncome: 5000.01,
    maxMonthlyIncome: 9600,
    interestRangePercent: [7.66, 8.16],
    maxPropertyValue: 400_000,
    maxSubsidy: null,
    highlights: ["Sem subsídio direto, mas com juros abaixo do mercado.", "Imóveis de até R$ 400 mil."],
  },
  {
    id: "faixa-4",
    label: "Faixa 4 (classe média)",
    minMonthlyIncome: 9600.01,
    maxMonthlyIncome: 13_000,
    interestRangePercent: [10, 10.5],
    maxPropertyValue: 600_000,
    maxSubsidy: null,
    highlights: ["Sem subsídio direto.", "Imóveis de até R$ 600 mil e prazo de até 420 meses."],
  },
];

export type McmvApplicant = {
  monthlyFamilyIncome: number;
  ownsResidentialProperty: boolean;
  hadFederalHousingBenefit: boolean;
  hasActiveSfhFinancing: boolean;
  isAdultOrEmancipated: boolean;
  propertyValue: number | null;
};

export type McmvAssessment = {
  eligible: boolean;
  band: McmvBand | null;
  blockers: string[];
  warnings: string[];
};

export function findBandForIncome(monthlyFamilyIncome: number): McmvBand | null {
  return (
    MCMV_BANDS.find(
      (band) => monthlyFamilyIncome >= band.minMonthlyIncome && monthlyFamilyIncome <= band.maxMonthlyIncome,
    ) ?? null
  );
}

function personalBlockers(applicant: McmvApplicant): string[] {
  const blockers: string[] = [];
  if (!applicant.isAdultOrEmancipated) {
    blockers.push("É preciso ter 18 anos ou mais (ou ser emancipado).");
  }
  if (applicant.ownsResidentialProperty) {
    blockers.push("Quem já é dono de imóvel residencial não pode participar.");
  }
  if (applicant.hadFederalHousingBenefit) {
    blockers.push("Quem já recebeu benefício habitacional do governo federal não pode participar.");
  }
  if (applicant.hasActiveSfhFinancing) {
    blockers.push("Quem tem financiamento ativo no Sistema Financeiro de Habitação não pode participar.");
  }
  return blockers;
}

function incomeBlockers(band: McmvBand | null): string[] {
  const highestLimit = MCMV_BANDS[MCMV_BANDS.length - 1].maxMonthlyIncome;
  return band ? [] : [`A renda familiar bruta precisa ser de até R$ ${highestLimit.toLocaleString("pt-BR")} por mês.`];
}

function propertyWarnings(band: McmvBand | null, propertyValue: number | null): string[] {
  if (!band || propertyValue === null || propertyValue <= band.maxPropertyValue) {
    return [];
  }
  return [
    `O imóvel informado passa do teto da ${band.label} (R$ ${band.maxPropertyValue.toLocaleString("pt-BR")}). Procure um imóvel dentro do limite ou confira o teto da sua cidade.`,
  ];
}

export function assessMcmvEligibility(applicant: McmvApplicant): McmvAssessment {
  const band = findBandForIncome(applicant.monthlyFamilyIncome);
  const blockers = [...personalBlockers(applicant), ...incomeBlockers(band)];
  return {
    eligible: blockers.length === 0,
    band,
    blockers,
    warnings: propertyWarnings(band, applicant.propertyValue),
  };
}

export function maxAffordableInstallment(monthlyFamilyIncome: number, incomeCommitmentRatio = 0.3): number {
  return Math.max(monthlyFamilyIncome, 0) * incomeCommitmentRatio;
}
