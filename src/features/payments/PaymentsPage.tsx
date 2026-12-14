import { Plus, Receipt } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { StatCard } from "@/components/ui/display.tsx";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { Field, SelectInput } from "@/components/ui/form-controls.tsx";
import { summarizePayments } from "@/domain/property-summary.ts";
import { formatCurrency } from "@/lib/format.ts";
import { useParticipants } from "@/features/participants/participant-queries.ts";
import { usePlanItems } from "@/features/payment-plan/plan-queries.ts";
import { usePropertyOutlet } from "@/features/properties/property-outlet.ts";
import type { PaymentWithContributions } from "@shared/database.types.ts";
import { PAYMENT_CATEGORIES, PAYMENT_CATEGORY_LABELS, type PaymentCategory } from "@shared/payment-categories.ts";
import { PaymentFormModal, type PaymentDraft } from "./PaymentFormModal.tsx";
import { useDeletePayment, usePayments } from "./payment-queries.ts";
import { PaymentsTable } from "./PaymentsTable.tsx";
import { ReceiptImporter } from "./ReceiptImporter.tsx";

type EditorState = {
  isOpen: boolean;
  payment: PaymentWithContributions | null;
  draft: PaymentDraft | null;
  importId: string | null;
};

const CLOSED_EDITOR: EditorState = { isOpen: false, payment: null, draft: null, importId: null };

export function PaymentsPage() {
  const { property, canEdit } = usePropertyOutlet();
  const payments = usePayments(property.id);
  const participants = useParticipants(property.id);
  const planItems = usePlanItems(property.id);
  const deletePayment = useDeletePayment(property.id);
  const [editor, setEditor] = useState<EditorState>(CLOSED_EDITOR);
  const [categoryFilter, setCategoryFilter] = useState<PaymentCategory | "todas">("todas");
  const [reviewedImports, setReviewedImports] = useState<ReadonlySet<string>>(new Set());

  const filtered = useMemo(
    () => (payments.data ?? []).filter((payment) => categoryFilter === "todas" || payment.category === categoryFilter),
    [payments.data, categoryFilter],
  );
  const totals = summarizePayments(payments.data ?? []);

  const markImportReviewed = () => {
    const importId = editor.importId;
    if (importId) setReviewedImports((current) => new Set([...current, importId]));
  };

  if (payments.isPending || participants.isPending) {
    return <LoadingState />;
  }

  return (
    <div className="flex flex-col gap-6">
      {payments.error ? <Alert tone="error">{errorMessageOf(payments.error)}</Alert> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total registrado" value={formatCurrency(totals.total)} detail={`${payments.data?.length ?? 0} pagamentos`} />
        <StatCard label="Compra do imóvel" value={formatCurrency(totals.acquisitionTotal)} detail="Entrada, parcelas e financiamento" />
        <StatCard label="Outros custos" value={formatCurrency(totals.otherCostsTotal)} detail="ITBI, cartório, reforma, móveis..." />
      </div>
      {canEdit ? (
        <ReceiptImporter
          propertyId={property.id}
          reviewedIds={reviewedImports}
          onReview={(draft, importId) => setEditor({ isOpen: true, payment: null, draft, importId })}
        />
      ) : null}
      <Card>
        <CardHeader
          title="Pagamentos"
          actions={
            <>
              <Field label="Categoria" htmlFor="payment-filter" className="w-56">
                <SelectInput id="payment-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as PaymentCategory | "todas")}>
                  <option value="todas">Todas</option>
                  {PAYMENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {PAYMENT_CATEGORY_LABELS[category]}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              {canEdit ? (
                <Button className="self-end" icon={<Plus className="size-4" />} onClick={() => setEditor({ ...CLOSED_EDITOR, isOpen: true })}>
                  Registrar pagamento
                </Button>
              ) : null}
            </>
          }
        />
        {deletePayment.error ? <Alert tone="error">{errorMessageOf(deletePayment.error)}</Alert> : null}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Receipt className="size-6" />}
            title="Nenhum pagamento por aqui"
            description="Registre sinal, parcelas, ITBI, cartório e qualquer gasto com a casa. Anexe o comprovante para ter tudo guardado."
          />
        ) : (
          <PaymentsTable
            payments={filtered}
            participants={participants.data ?? []}
            canEdit={canEdit}
            onEdit={(payment) => setEditor({ isOpen: true, payment, draft: null, importId: null })}
            onDelete={(payment) => window.confirm("Excluir este pagamento e o comprovante anexado?") && deletePayment.mutate(payment)}
          />
        )}
      </Card>
      <PaymentFormModal
        propertyId={property.id}
        participants={participants.data ?? []}
        planItems={planItems.data ?? []}
        payment={editor.payment}
        draft={editor.draft}
        isOpen={editor.isOpen}
        onSaved={markImportReviewed}
        onClose={() => setEditor(CLOSED_EDITOR)}
      />
    </div>
  );
}
