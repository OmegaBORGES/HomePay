import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, SelectInput, TextInput } from "@/components/ui/form-controls.tsx";
import { Modal } from "@/components/ui/Modal.tsx";
import { formatCurrency } from "@/lib/format.ts";
import type { PaymentPlanItemRow } from "@shared/database.types.ts";
import { PLAN_ITEM_KINDS, PLAN_ITEM_KIND_LABELS } from "@shared/payment-categories.ts";
import { useSavePlanItem } from "./plan-queries.ts";

const PlanItemSchema = z.object({
  kind: z.enum(PLAN_ITEM_KINDS),
  description: z.string().max(120),
  installment_amount: z.number({ error: "Informe o valor." }).positive("O valor precisa ser maior que zero."),
  installments_count: z.number({ error: "Informe a quantidade." }).int().min(1).max(600),
  first_due_date: z.string().min(1, "Informe a data do primeiro vencimento."),
  interval_months: z.number({ error: "Informe o intervalo." }).int().min(1).max(120),
});

type PlanItemFormValues = z.infer<typeof PlanItemSchema>;

const DEFAULT_INTERVAL: Record<PlanItemFormValues["kind"], number> = {
  sinal: 1,
  mensal: 1,
  balao: 6,
  chaves: 1,
  pos_chave: 1,
  outro: 1,
};

function initialValues(item: PaymentPlanItemRow | null): PlanItemFormValues {
  return {
    kind: item?.kind ?? "mensal",
    description: item?.description ?? "",
    installment_amount: item?.installment_amount ?? Number.NaN,
    installments_count: item?.installments_count ?? 1,
    first_due_date: item?.first_due_date ?? "",
    interval_months: item?.interval_months ?? 1,
  };
}

type PlanItemFormModalProps = {
  propertyId: string;
  item: PaymentPlanItemRow | null;
  isOpen: boolean;
  onClose: () => void;
};

export function PlanItemFormModal({ propertyId, item, isOpen, onClose }: PlanItemFormModalProps) {
  const savePlanItem = useSavePlanItem(propertyId);
  const form = useForm<PlanItemFormValues>({ resolver: zodResolver(PlanItemSchema), defaultValues: initialValues(item) });
  const errors = form.formState.errors;
  const [installmentAmount, installmentsCount] = useWatch({ control: form.control, name: ["installment_amount", "installments_count"] });
  const total = (installmentAmount || 0) * (installmentsCount || 0);

  useEffect(() => {
    if (isOpen) form.reset(initialValues(item));
  }, [isOpen, item, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    await savePlanItem.mutateAsync({ id: item?.id, property_id: propertyId, ...values, description: values.description.trim() || null });
    onClose();
  });

  const kindField = form.register("kind", {
    onChange: (event: { target: { value: PlanItemFormValues["kind"] } }) => form.setValue("interval_months", DEFAULT_INTERVAL[event.target.value]),
  });

  return (
    <Modal title={item ? "Editar parte do plano" : "Adicionar ao plano de pagamento"} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2" noValidate>
        <Field label="Tipo" htmlFor="plan-kind">
          <SelectInput id="plan-kind" {...kindField}>
            {PLAN_ITEM_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {PLAN_ITEM_KIND_LABELS[kind]}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Descrição" htmlFor="plan-description" hint="Opcional. Ex.: Balão de dezembro">
          <TextInput id="plan-description" {...form.register("description")} />
        </Field>
        <Field label="Valor de cada parcela (R$)" htmlFor="plan-amount" error={errors.installment_amount?.message}>
          <TextInput id="plan-amount" type="number" step="0.01" min="0" {...form.register("installment_amount", { valueAsNumber: true })} />
        </Field>
        <Field label="Quantidade de parcelas" htmlFor="plan-count" error={errors.installments_count?.message}>
          <TextInput id="plan-count" type="number" min="1" {...form.register("installments_count", { valueAsNumber: true })} />
        </Field>
        <Field label="Primeiro vencimento" htmlFor="plan-first-due" error={errors.first_due_date?.message}>
          <TextInput id="plan-first-due" type="date" {...form.register("first_due_date")} />
        </Field>
        <Field label="Intervalo entre parcelas (meses)" htmlFor="plan-interval" error={errors.interval_months?.message} hint="1 = mensal, 6 = semestral, 12 = anual">
          <TextInput id="plan-interval" type="number" min="1" {...form.register("interval_months", { valueAsNumber: true })} />
        </Field>
        <p className="text-sm text-stone-600 md:col-span-2">
          Total desta parte: <strong className="tabular">{formatCurrency(total)}</strong>
        </p>
        {savePlanItem.error ? (
          <Alert tone="error" className="md:col-span-2">
            {errorMessageOf(savePlanItem.error)}
          </Alert>
        ) : null}
        <div className="flex justify-end gap-2 md:col-span-2">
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
