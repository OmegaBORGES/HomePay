import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import { useMemo, useState, type ChangeEvent } from "react";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { PageHeader, StatCard } from "@/components/ui/display.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { Checkbox } from "@/components/ui/form-controls.tsx";
import { NumberField } from "@/components/ui/NumberField.tsx";
import { monthlyRateFromAnnual, presentValueForInstallment } from "@/domain/financing.ts";
import { MCMV_REFERENCE, assessMcmvEligibility, maxAffordableInstallment, type McmvApplicant, type McmvBand } from "@/domain/mcmv.ts";
import { formatCurrency } from "@/lib/format.ts";
import { McmvBandsTable } from "@/features/learn/McmvBandsTable.tsx";

const ESTIMATE_TERM_MONTHS = 360;

const DEFAULT_APPLICANT: McmvApplicant = {
  monthlyFamilyIncome: 4500,
  ownsResidentialProperty: false,
  hadFederalHousingBenefit: false,
  hasActiveSfhFinancing: false,
  isAdultOrEmancipated: true,
  propertyValue: 250_000,
};

function estimatedFinancing(band: McmvBand, income: number): number {
  const monthlyRate = monthlyRateFromAnnual(band.interestRangePercent[1]);
  return presentValueForInstallment(maxAffordableInstallment(income), monthlyRate, ESTIMATE_TERM_MONTHS);
}

function ApplicantForm({ applicant, onChange }: { applicant: McmvApplicant; onChange: (next: McmvApplicant) => void }) {
  const toggle = (key: keyof McmvApplicant) => (event: ChangeEvent<HTMLInputElement>) =>
    onChange({ ...applicant, [key]: event.target.checked });
  return (
    <Card className="flex flex-col gap-4">
      <CardHeader title="Sobre a sua família" />
      <NumberField
        label="Renda bruta mensal da família"
        prefix="R$"
        step={100}
        value={applicant.monthlyFamilyIncome}
        onChange={(value) => onChange({ ...applicant, monthlyFamilyIncome: value })}
        hint="Some a renda de todos que vão comprar juntos, antes dos descontos."
      />
      <NumberField
        label="Valor do imóvel que você procura"
        prefix="R$"
        step={5000}
        value={applicant.propertyValue ?? 0}
        onChange={(value) => onChange({ ...applicant, propertyValue: value > 0 ? value : null })}
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium text-stone-700">Marque o que se aplica a alguém da família</legend>
        <Checkbox id="possui-imovel" label="Já é dono de um imóvel residencial" checked={applicant.ownsResidentialProperty} onChange={toggle("ownsResidentialProperty")} />
        <Checkbox id="beneficio" label="Já recebeu benefício habitacional do governo" checked={applicant.hadFederalHousingBenefit} onChange={toggle("hadFederalHousingBenefit")} />
        <Checkbox id="sfh" label="Tem financiamento imobiliário ativo (SFH)" checked={applicant.hasActiveSfhFinancing} onChange={toggle("hasActiveSfhFinancing")} />
        <Checkbox id="maioridade" label="Quem vai assinar tem 18 anos ou mais" checked={applicant.isAdultOrEmancipated} onChange={toggle("isAdultOrEmancipated")} />
      </fieldset>
    </Card>
  );
}

function BandDetails({ band, income }: { band: McmvBand; income: number }) {
  const [minRate, maxRate] = band.interestRangePercent;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Juros estimados" value={`${minRate.toLocaleString("pt-BR")}% a ${maxRate.toLocaleString("pt-BR")}%`} detail="ao ano" />
        <StatCard label="Parcela que cabe na renda" value={formatCurrency(maxAffordableInstallment(income))} detail="30% da renda bruta" />
        <StatCard
          label="Financiamento aproximado"
          value={formatCurrency(estimatedFinancing(band, income))}
          detail={`Price, ${ESTIMATE_TERM_MONTHS} meses, maior taxa da faixa`}
        />
      </div>
      <ul className="list-disc space-y-1 pl-5 text-sm text-stone-600">
        {band.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
    </div>
  );
}

export function McmvSimulatorPage() {
  const [applicant, setApplicant] = useState<McmvApplicant>(DEFAULT_APPLICANT);
  const assessment = useMemo(() => assessMcmvEligibility(applicant), [applicant]);

  return (
    <div>
      <PageHeader
        title="Posso entrar no Minha Casa, Minha Vida?"
        description={`Uma verificação rápida com base nas regras gerais do programa (${MCMV_REFERENCE.legalBasis}). A análise oficial é feita pela Caixa ou pelo banco.`}
      />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <ApplicantForm applicant={applicant} onChange={setApplicant} />
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <div className="flex items-start gap-3">
              {assessment.eligible ? <CheckCircle2 className="mt-0.5 size-6 text-emerald-600" /> : <XCircle className="mt-0.5 size-6 text-red-600" />}
              <div>
                <h2 className="text-lg font-semibold">
                  {assessment.eligible ? `Você parece se enquadrar na ${assessment.band?.label}` : "Pelas regras gerais, você ainda não se enquadra"}
                </h2>
                {assessment.blockers.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600">
                    {assessment.blockers.map((blocker) => (
                      <li key={blocker}>{blocker}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
            {assessment.eligible && assessment.band ? (
              <div className="mt-5">
                <BandDetails band={assessment.band} income={applicant.monthlyFamilyIncome} />
              </div>
            ) : null}
          </Card>
          {assessment.warnings.map((warning) => (
            <Alert key={warning} tone="warning">
              {warning}
            </Alert>
          ))}
          <McmvBandsTable highlightBand={assessment.band?.id ?? null} />
          <div className="flex flex-wrap gap-4 text-sm">
            <a className="inline-flex items-center gap-1 text-brand-700 hover:underline" href={MCMV_REFERENCE.officialUrl} target="_blank" rel="noreferrer">
              Página oficial do programa <ExternalLink className="size-3.5" />
            </a>
            <a className="inline-flex items-center gap-1 text-brand-700 hover:underline" href={MCMV_REFERENCE.caixaUrl} target="_blank" rel="noreferrer">
              Minha Casa, Minha Vida na Caixa <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
