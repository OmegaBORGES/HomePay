import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, SelectInput, TextInput } from "@/components/ui/form-controls.tsx";
import { Modal } from "@/components/ui/Modal.tsx";
import type { FinancingRow } from "@shared/database.types.ts";
import { useSaveFinancing } from "./plan-queries.ts";

const FinancingSchema = z.object({
  bank: z.string().trim().min(1, "Informe o banco.").max(80),
  financed_amount: z.number({ error: "Informe o valor financiado." }).positive(),
  annual_interest_rate: z.number({ error: "Informe a taxa." }).min(0).max(99),
  term_months: z.number({ error: "Informe o prazo." }).int().min(1).max(600),
  amortization_system: z.enum(["SAC", "PRICE"]),
  first_due_date: z.string().min(1, "Informe a data da primeira parcela."),
  fgts_amount: z.number().min(0),
  monthly_insurance: z.number().min(0),
  monthly_fee: z.number().min(0),
});

type FinancingFormValues = z.infer<typeof FinancingSchema>;

function initialValues(financing: FinancingRow | null): FinancingFormValues {
  return {
    bank: financing?.bank ?? "",
    financed_amount: financing?.financed_amount ?? Number.NaN,
    annual_interest_rate: financing?.annual_interest_rate ?? Number.NaN,
    term_months: financing?.term_months ?? 360,
    amortization_system: financing?.amortization_system ?? "SAC",
    first_due_date: financing?.first_due_date ?? "",
    fgts_amount: financing?.fgts_amount ?? 0,
    monthly_insurance: financing?.monthly_insurance ?? 0,
    monthly_fee: financing?.monthly_fee ?? 0,
  };
}

type FinancingFormModalProps = {
  propertyId: string;
  financing: FinancingRow | null;
  isOpen: boolean;
  onClose: () => void;
};

export function FinancingFormModal({ propertyId, financing, isOpen, onClose }: FinancingFormModalProps) {
  const saveFinancing = useSaveFinancing(propertyId);
  const form = useForm<FinancingFormValues>({ resolver: zodResolver(FinancingSchema), defaultValues: initialValues(financing) });
  const errors = form.formState.errors;
  const numeric = { valueAsNumber: true } as const;

  useEffect(() => {
    if (isOpen) form.reset(initialValues(financing));
  }, [isOpen, financing, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    await saveFinancing.mutateAsync({ id: financing?.id, property_id: propertyId, ...values });
    onClose();
  });

  return (
    <Modal title={financing ? "Editar financiamento" : "Cadastrar financiamento"} isOpen={isOpen} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-3" noValidate>
        <Field label="Banco" htmlFor="financing-bank" error={errors.bank?.message}>
          <TextInput id="financing-bank" placeholder="Ex.: Caixa" {...form.register("bank")} />
        </Field>
        <Field label="Valor financiado (R$)" htmlFor="financing-amount" error={errors.financed_amount?.message}>
          <TextInput id="financing-amount" type="number" step="0.01" min="0" {...form.register("financed_amount", numeric)} />
        </Field>
        <Field label="Juros efetivos (% ao ano)" htmlFor="financing-rate" error={errors.annual_interest_rate?.message} hint="Está no contrato como taxa efetiva anual.">
          <TextInput id="financing-rate" type="number" step="0.0001" min="0" {...form.register("annual_interest_rate", numeric)} />
        </Field>
        <Field label="Prazo (meses)" htmlFor="financing-term" error={errors.term_months?.message}>
          <TextInput id="financing-term" type="number" min="1" max="600" {...form.register("term_months", numeric)} />
        </Field>
        <Field label="Sistema" htmlFor="financing-system">
          <SelectInput id="financing-system" {...form.register("amortization_system")}>
            <option value="SAC">SAC</option>
            <option value="PRICE">Price</option>
          </SelectInput>
        </Field>
        <Field label="Primeira parcela" htmlFor="financing-first-due" error={errors.first_due_date?.message}>
          <TextInput id="financing-first-due" type="date" {...form.register("first_due_date")} />
        </Field>
        <Field label="FGTS usado na compra (R$)" htmlFor="financing-fgts">
          <TextInput id="financing-fgts" type="number" step="0.01" min="0" {...form.register("fgts_amount", numeric)} />
        </Field>
        <Field label="Seguros MIP + DFI por mês (R$)" htmlFor="financing-insurance">
          <TextInput id="financing-insurance" type="number" step="0.01" min="0" {...form.register("monthly_insurance", numeric)} />
        </Field>
        <Field label="Taxa de administração por mês (R$)" htmlFor="financing-fee">
          <TextInput id="financing-fee" type="number" step="0.01" min="0" {...form.register("monthly_fee", numeric)} />
        </Field>
        {saveFinancing.error ? (
          <Alert tone="error" className="md:col-span-3">
            {errorMessageOf(saveFinancing.error)}
          </Alert>
        ) : null}
        <div className="flex justify-end gap-2 md:col-span-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={form.formState.isSubmitting}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
