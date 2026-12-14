import { useMemo, useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Field, SelectInput } from "@/components/ui/form-controls.tsx";
import { NumberField } from "@/components/ui/NumberField.tsx";
import { savingsFromExtras, type FinancingTerms } from "@/domain/financing.ts";
import { addMonthsToIsoDate } from "@/lib/dates.ts";
import { formatCurrency, formatMonths } from "@/lib/format.ts";
import type { AmortizationStrategy } from "@shared/database.types.ts";

export function ExtraAmortizationCard({ terms }: { terms: FinancingTerms }) {
  const [amount, setAmount] = useState(20_000);
  const [afterMonths, setAfterMonths] = useState(12);
  const [strategy, setStrategy] = useState<AmortizationStrategy>("prazo");

  const savings = useMemo(() => {
    const paidOn = addMonthsToIsoDate(terms.firstDueDate, Math.max(afterMonths - 1, 0));
    return savingsFromExtras(terms, [{ paidOn, amount, strategy }]);
  }, [terms, amount, afterMonths, strategy]);

  return (
    <Card>
      <CardHeader title="E se eu amortizar?" description="Simule um pagamento extra e veja quanto de juros você economiza." />
      <div className="grid gap-4 md:grid-cols-3">
        <NumberField label="Valor extra" prefix="R$" value={amount} step={1000} onChange={setAmount} />
        <NumberField label="Depois de quantos meses" value={afterMonths} min={1} max={terms.termMonths} onChange={setAfterMonths} />
        <Field label="O que reduzir" htmlFor="estrategia-amortizacao">
          <SelectInput
            id="estrategia-amortizacao"
            value={strategy}
            onChange={(event) => setStrategy(event.target.value as AmortizationStrategy)}
          >
            <option value="prazo">Reduzir o prazo</option>
            <option value="parcela">Reduzir a parcela</option>
          </SelectInput>
        </Field>
      </div>
      <div className="mt-4 grid gap-4 rounded-xl bg-emerald-50 p-4 text-emerald-900 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-wide">Juros economizados</p>
          <p className="text-2xl font-semibold">{formatCurrency(savings.interestSaved)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide">Prazo reduzido em</p>
          <p className="text-2xl font-semibold">{savings.monthsSaved > 0 ? formatMonths(savings.monthsSaved) : "—"}</p>
        </div>
      </div>
    </Card>
  );
}
