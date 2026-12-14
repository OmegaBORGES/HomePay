import { useMemo, useState } from "react";
import { BalanceAreaChart } from "@/components/charts/BalanceAreaChart.tsx";
import { MultiLineChart } from "@/components/charts/MultiLineChart.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { PageHeader, StatCard } from "@/components/ui/display.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { Field, SelectInput } from "@/components/ui/form-controls.tsx";
import { NumberField } from "@/components/ui/NumberField.tsx";
import { buildFinancingSchedule, type FinancingSchedule, type FinancingTerms } from "@/domain/financing.ts";
import { CATEGORICAL_SERIES } from "@/lib/chart-palette.ts";
import { addMonthsToIsoDate, todayIsoDate } from "@/lib/dates.ts";
import { formatCurrency, formatPercent } from "@/lib/format.ts";
import type { AmortizationSystem } from "@shared/database.types.ts";
import { ExtraAmortizationCard } from "./ExtraAmortizationCard.tsx";
import { installmentComparisonRows, yearlyBalancePoints } from "./financing-chart-data.ts";
import { YearlyScheduleTable } from "./YearlyScheduleTable.tsx";

type SimulatorInputs = {
  propertyValue: number;
  downPayment: number;
  annualRatePercent: number;
  termMonths: number;
  system: AmortizationSystem;
  monthlyCharges: number;
  familyIncome: number;
};

const DEFAULT_INPUTS: SimulatorInputs = {
  propertyValue: 400_000,
  downPayment: 80_000,
  annualRatePercent: 11.5,
  termMonths: 360,
  system: "SAC",
  monthlyCharges: 150,
  familyIncome: 12_000,
};

function termsFrom(inputs: SimulatorInputs, system: AmortizationSystem): FinancingTerms {
  return {
    principal: Math.max(inputs.propertyValue - inputs.downPayment, 0),
    annualRatePercent: inputs.annualRatePercent,
    termMonths: Math.max(Math.round(inputs.termMonths), 1),
    system,
    firstDueDate: addMonthsToIsoDate(todayIsoDate(), 1),
    monthlyInsurance: inputs.monthlyCharges,
    monthlyFee: 0,
  };
}

function SimulatorForm({ inputs, onChange }: { inputs: SimulatorInputs; onChange: (next: SimulatorInputs) => void }) {
  const update = <Key extends keyof SimulatorInputs>(key: Key, value: SimulatorInputs[Key]) => onChange({ ...inputs, [key]: value });
  return (
    <Card className="flex flex-col gap-4">
      <CardHeader title="Seus números" description="Altere os valores e veja o resultado na hora." />
      <NumberField label="Valor do imóvel" prefix="R$" step={5000} value={inputs.propertyValue} onChange={(value) => update("propertyValue", value)} />
      <NumberField
        label="Entrada"
        prefix="R$"
        step={5000}
        value={inputs.downPayment}
        onChange={(value) => update("downPayment", value)}
        hint={`${formatPercent(inputs.propertyValue > 0 ? inputs.downPayment / inputs.propertyValue : 0)} do valor do imóvel`}
      />
      <NumberField
        label="Juros efetivos ao ano"
        suffix="% a.a."
        step={0.1}
        value={inputs.annualRatePercent}
        onChange={(value) => update("annualRatePercent", value)}
      />
      <NumberField label="Prazo" suffix="meses" step={12} min={12} max={420} value={inputs.termMonths} onChange={(value) => update("termMonths", value)} />
      <Field label="Sistema de amortização" htmlFor="sistema">
        <SelectInput id="sistema" value={inputs.system} onChange={(event) => update("system", event.target.value as AmortizationSystem)}>
          <option value="SAC">SAC (parcelas decrescentes)</option>
          <option value="PRICE">Price (parcelas fixas)</option>
        </SelectInput>
      </Field>
      <NumberField
        label="Seguros e taxas por mês"
        prefix="R$"
        step={10}
        value={inputs.monthlyCharges}
        onChange={(value) => update("monthlyCharges", value)}
        hint="MIP, DFI e taxa de administração (estimativa)."
      />
      <NumberField label="Renda bruta da família" prefix="R$" step={500} value={inputs.familyIncome} onChange={(value) => update("familyIncome", value)} />
    </Card>
  );
}

function SimulationHighlights({ schedule, terms, familyIncome }: { schedule: FinancingSchedule; terms: FinancingTerms; familyIncome: number }) {
  const first = schedule.entries[0];
  const last = schedule.entries.at(-1);
  const commitment = familyIncome > 0 && first ? first.totalPayment / familyIncome : null;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard label="Valor financiado" value={formatCurrency(terms.principal)} />
      <StatCard label="Primeira parcela" value={formatCurrency(first?.totalPayment ?? 0)} detail={`Comprometimento da renda: ${formatPercent(commitment)}`} />
      <StatCard label="Última parcela" value={formatCurrency(last?.totalPayment ?? 0)} />
      <StatCard label="Total de juros" value={formatCurrency(schedule.totalInterest)} />
      <StatCard label="Seguros e taxas" value={formatCurrency(schedule.totalCharges)} />
      <StatCard label="Total pago ao banco" value={formatCurrency(schedule.totalPaid)} />
    </div>
  );
}

export function FinancingSimulatorPage() {
  const [inputs, setInputs] = useState<SimulatorInputs>(DEFAULT_INPUTS);
  const simulation = useMemo(() => {
    const terms = termsFrom(inputs, inputs.system);
    const sac = buildFinancingSchedule(termsFrom(inputs, "SAC"));
    const price = buildFinancingSchedule(termsFrom(inputs, "PRICE"));
    return { terms, schedule: inputs.system === "SAC" ? sac : price, sac, price };
  }, [inputs]);
  const first = simulation.schedule.entries[0];
  const isAboveIncomeLimit = inputs.familyIncome > 0 && first && first.totalPayment > inputs.familyIncome * 0.3;

  return (
    <div>
      <PageHeader
        title="Simulador de financiamento"
        description="Uma estimativa didática. A TR, a idade dos compradores e a política de cada banco mudam o resultado final."
      />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <SimulatorForm inputs={inputs} onChange={setInputs} />
        <div className="flex min-w-0 flex-col gap-6">
          {isAboveIncomeLimit ? (
            <Alert tone="warning" title="A parcela passa de 30% da renda">
              A maioria dos bancos limita a primeira parcela a cerca de 30% da renda bruta. Aumente a entrada, o prazo ou some a renda de outra pessoa.
            </Alert>
          ) : null}
          <SimulationHighlights schedule={simulation.schedule} terms={simulation.terms} familyIncome={inputs.familyIncome} />
          <Card>
            <CardHeader title="SAC × Price" description="Parcela mensal (com seguros e taxas) ao longo do contrato." />
            <MultiLineChart
              xKey="month"
              rows={installmentComparisonRows(simulation.sac.entries, simulation.price.entries)}
              series={[
                { key: "sac", label: `SAC — juros totais ${formatCurrency(simulation.sac.totalInterest)}`, color: CATEGORICAL_SERIES[0] },
                { key: "price", label: `Price — juros totais ${formatCurrency(simulation.price.totalInterest)}`, color: CATEGORICAL_SERIES[1] },
              ]}
              ariaLabel="Comparação das parcelas entre SAC e Price"
            />
          </Card>
          <Card>
            <CardHeader title="Saldo devedor" description="Quanto ainda falta pagar ao fim de cada ano." />
            <BalanceAreaChart points={yearlyBalancePoints(simulation.schedule.entries, simulation.terms.principal)} ariaLabel="Evolução do saldo devedor" />
          </Card>
          <ExtraAmortizationCard terms={simulation.terms} />
          <Card>
            <CardHeader title="Resumo ano a ano" />
            <YearlyScheduleTable entries={simulation.schedule.entries} />
          </Card>
        </div>
      </div>
    </div>
  );
}
