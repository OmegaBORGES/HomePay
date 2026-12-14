import { zodResolver } from "@hookform/resolvers/zod";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, SelectInput, TextInput } from "@/components/ui/form-controls.tsx";
import { Modal } from "@/components/ui/Modal.tsx";
import { todayIsoDate } from "@/lib/dates.ts";
import { formatCurrency, formatDate } from "@/lib/format.ts";
import { openStoredFile, uploadPropertyFile } from "@/lib/storage.ts";
import type { ParticipantRow, PaymentPlanItemRow, PaymentWithContributions } from "@shared/database.types.ts";
import { PAYMENT_CATEGORIES, PAYMENT_CATEGORY_LABELS, PLAN_ITEM_KIND_LABELS, type PaymentCategory } from "@shared/payment-categories.ts";
import { contributionsFromSplit, splitStateFromContributions, type SplitState } from "./contribution-split.ts";
import { ContributionSplitEditor } from "./ContributionSplitEditor.tsx";
import { useSavePayment } from "./payment-queries.ts";

export type PaymentDraft = {
  paidOn: string | null;
  amount: number | null;
  category: PaymentCategory;
  description: string;
  receiptPath: string | null;
};

const PaymentSchema = z.object({
  paid_on: z.string().min(1, "Informe a data."),
  amount: z.number({ error: "Informe o valor." }).positive("O valor precisa ser maior que zero."),
  category: z.enum(PAYMENT_CATEGORIES),
  description: z.string().max(200),
  plan_item_id: z.string(),
});

type PaymentFormValues = z.infer<typeof PaymentSchema>;

type PaymentFormModalProps = {
  propertyId: string;
  participants: ParticipantRow[];
  planItems: PaymentPlanItemRow[];
  payment: PaymentWithContributions | null;
  draft: PaymentDraft | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
};

function initialValues(payment: PaymentWithContributions | null, draft: PaymentDraft | null): PaymentFormValues {
  return {
    paid_on: payment?.paid_on ?? draft?.paidOn ?? todayIsoDate(),
    amount: payment?.amount ?? draft?.amount ?? Number.NaN,
    category: payment?.category ?? draft?.category ?? "mensal",
    description: payment?.description ?? draft?.description ?? "",
    plan_item_id: payment?.plan_item_id ?? "",
  };
}

function planItemLabel(item: PaymentPlanItemRow): string {
  const label = item.description || PLAN_ITEM_KIND_LABELS[item.kind];
  return `${label} — ${item.installments_count}x ${formatCurrency(item.installment_amount)} (desde ${formatDate(item.first_due_date)})`;
}

type PaymentFormProps = Omit<PaymentFormModalProps, "isOpen">;

function PaymentForm({ propertyId, participants, planItems, payment, draft, onClose, onSaved }: PaymentFormProps) {
  const savePayment = useSavePayment(propertyId);
  const participantIds = participants.map((participant) => participant.id);
  const form = useForm<PaymentFormValues>({ resolver: zodResolver(PaymentSchema), defaultValues: initialValues(payment, draft) });
  const [split, setSplit] = useState<SplitState>(() => splitStateFromContributions(payment?.payment_contributions ?? [], payment?.amount ?? 0, participantIds));
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const watchedAmount = useWatch({ control: form.control, name: "amount" });
  const existingReceipt = payment?.receipt_path ?? draft?.receiptPath ?? null;
  const errors = form.formState.errors;

  const planItemField = form.register("plan_item_id", {
    onChange: (event: { target: { value: string } }) => {
      const item = planItems.find((candidate) => candidate.id === event.target.value);
      if (!item) return;
      form.setValue("category", item.kind);
      if (!(form.getValues("amount") > 0)) form.setValue("amount", item.installment_amount);
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const receiptPath = receiptFile ? await uploadPropertyFile("receipts", propertyId, receiptFile, receiptFile.name) : existingReceipt;
    await savePayment.mutateAsync({
      id: payment?.id,
      payment: {
        paid_on: values.paid_on,
        amount: values.amount,
        category: values.category,
        description: values.description.trim() || null,
        plan_item_id: values.plan_item_id || null,
        receipt_path: receiptPath,
      },
      contributions: contributionsFromSplit(split, values.amount, participantIds),
    });
    onSaved?.();
    onClose();
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2" noValidate>
      <Field label="Data do pagamento" htmlFor="payment-date" error={errors.paid_on?.message}>
        <TextInput id="payment-date" type="date" {...form.register("paid_on")} />
      </Field>
      <Field label="Valor (R$)" htmlFor="payment-amount" error={errors.amount?.message}>
        <TextInput id="payment-amount" type="number" step="0.01" min="0" {...form.register("amount", { valueAsNumber: true })} />
      </Field>
      <Field label="Parcela do plano (opcional)" htmlFor="payment-plan-item" className="md:col-span-2" hint="Vincule para marcar a parcela como paga no cronograma.">
        <SelectInput id="payment-plan-item" {...planItemField}>
          <option value="">Nenhuma</option>
          {planItems.map((item) => (
            <option key={item.id} value={item.id}>
              {planItemLabel(item)}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Categoria" htmlFor="payment-category">
        <SelectInput id="payment-category" {...form.register("category")}>
          {PAYMENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {PAYMENT_CATEGORY_LABELS[category]}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Descrição" htmlFor="payment-description">
        <TextInput id="payment-description" placeholder="Ex.: Parcela 3 da entrada" {...form.register("description")} />
      </Field>
      <div className="md:col-span-2">
        <ContributionSplitEditor participants={participants} amount={watchedAmount || 0} state={split} onChange={setSplit} />
      </div>
      <Field label="Comprovante" htmlFor="payment-receipt" className="md:col-span-2" hint="PDF, PNG, JPG ou WEBP até 10 MB.">
        {existingReceipt && !receiptFile ? (
          <Button variant="secondary" size="sm" className="self-start" icon={<Paperclip className="size-4" />} onClick={() => void openStoredFile("receipts", existingReceipt)}>
            Ver comprovante anexado
          </Button>
        ) : null}
        <TextInput
          id="payment-receipt"
          type="file"
          accept="application/pdf,image/png,image/jpeg,image/webp"
          onChange={(event) => setReceiptFile(event.target.files?.[0] ?? null)}
        />
      </Field>
      {savePayment.error ? (
        <Alert tone="error" className="md:col-span-2">
          {errorMessageOf(savePayment.error)}
        </Alert>
      ) : null}
      <div className="flex justify-end gap-2 md:col-span-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={form.formState.isSubmitting}>
          Salvar pagamento
        </Button>
      </div>
    </form>
  );
}

export function PaymentFormModal(props: PaymentFormModalProps) {
  return (
    <Modal title={props.payment ? "Editar pagamento" : "Registrar pagamento"} isOpen={props.isOpen} onClose={props.onClose} wide>
      <PaymentForm {...props} />
    </Modal>
  );
}
