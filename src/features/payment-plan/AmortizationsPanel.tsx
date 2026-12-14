import { Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, SelectInput, TextInput } from "@/components/ui/form-controls.tsx";
import type { AmortizationSavings } from "@/domain/financing.ts";
import { todayIsoDate } from "@/lib/dates.ts";
import { formatCurrency, formatDate, formatMonths } from "@/lib/format.ts";
import type { AmortizationRow, AmortizationStrategy } from "@shared/database.types.ts";
import { useDeleteAmortization, useSaveAmortization } from "./plan-queries.ts";

type AmortizationsPanelProps = {
  propertyId: string;
  financingId: string;
  amortizations: AmortizationRow[];
  savings: AmortizationSavings;
  canEdit: boolean;
};

const STRATEGY_LABELS: Record<AmortizationStrategy, string> = { prazo: "reduziu o prazo", parcela: "reduziu a parcela" };

function NewAmortizationForm({ propertyId, financingId }: { propertyId: string; financingId: string }) {
  const saveAmortization = useSaveAmortization(propertyId);
  const [paidOn, setPaidOn] = useState(todayIsoDate());
  const [amount, setAmount] = useState("");
  const [strategy, setStrategy] = useState<AmortizationStrategy>("prazo");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = Number(amount);
    if (!paidOn || !(value > 0)) return;
    await saveAmortization.mutateAsync({ financing_id: financingId, paid_on: paidOn, amount: value, strategy });
    setAmount("");
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
      <Field label="Data" htmlFor="amortization-date">
        <TextInput id="amortization-date" type="date" value={paidOn} onChange={(event) => setPaidOn(event.target.value)} />
      </Field>
      <Field label="Valor (R$)" htmlFor="amortization-amount">
        <TextInput id="amortization-amount" type="number" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} />
      </Field>
      <Field label="O que reduzir" htmlFor="amortization-strategy">
        <SelectInput id="amortization-strategy" value={strategy} onChange={(event) => setStrategy(event.target.value as AmortizationStrategy)}>
          <option value="prazo">Prazo</option>
          <option value="parcela">Parcela</option>
        </SelectInput>
      </Field>
      <Button type="submit" isLoading={saveAmortization.isPending}>
        Registrar
      </Button>
      {saveAmortization.error ? (
        <Alert tone="error" className="md:col-span-4">
          {errorMessageOf(saveAmortization.error)}
        </Alert>
      ) : null}
    </form>
  );
}

export function AmortizationsPanel({ propertyId, financingId, amortizations, savings, canEdit }: AmortizationsPanelProps) {
  const deleteAmortization = useDeleteAmortization(propertyId);
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-stone-900">Amortizações extras</h3>
      {amortizations.length > 0 ? (
        <>
          <div className="grid gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-900 sm:grid-cols-2">
            <p>
              <span className="block text-xs uppercase tracking-wide">Juros economizados</span>
              <span className="text-xl font-semibold">{formatCurrency(savings.interestSaved)}</span>
            </p>
            <p>
              <span className="block text-xs uppercase tracking-wide">Meses a menos</span>
              <span className="text-xl font-semibold">{savings.monthsSaved > 0 ? formatMonths(savings.monthsSaved) : "—"}</span>
            </p>
          </div>
          <ul className="divide-y divide-stone-100 text-sm">
            {amortizations.map((amortization) => (
              <li key={amortization.id} className="flex items-center gap-3 py-2">
                <span className="tabular w-24 text-stone-500">{formatDate(amortization.paid_on)}</span>
                <span className="tabular flex-1 font-medium">{formatCurrency(amortization.amount)}</span>
                <span className="text-stone-500">{STRATEGY_LABELS[amortization.strategy]}</span>
                {canEdit ? (
                  <Button variant="ghost" size="sm" aria-label="Excluir amortização" icon={<Trash2 className="size-4" />} onClick={() => deleteAmortization.mutate(amortization.id)} />
                ) : null}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-stone-500">Nenhuma amortização registrada ainda.</p>
      )}
      {canEdit ? <NewAmortizationForm propertyId={propertyId} financingId={financingId} /> : null}
    </div>
  );
}
