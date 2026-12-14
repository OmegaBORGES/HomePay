import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { Alert } from "@/components/ui/feedback.tsx";
import { errorMessageOf } from "@/lib/errors.ts";
import { planTotal } from "@/domain/payment-plan.ts";
import { formatCurrency, formatDate } from "@/lib/format.ts";
import type { PaymentPlanItemRow, PropertyRow } from "@shared/database.types.ts";
import { PLAN_ITEM_KIND_LABELS } from "@shared/payment-categories.ts";
import { planItemFromRow } from "./plan-mappers.ts";
import { useDeletePlanItem } from "./plan-queries.ts";
import { PlanItemFormModal } from "./PlanItemFormModal.tsx";

type PlanItemsCardProps = {
  property: PropertyRow;
  items: PaymentPlanItemRow[];
  canEdit: boolean;
};

function intervalLabel(months: number, count: number): string {
  if (count === 1) return "única";
  if (months === 1) return "mensal";
  if (months === 6) return "semestral";
  if (months === 12) return "anual";
  return `a cada ${months} meses`;
}

export function PlanItemsCard({ property, items, canEdit }: PlanItemsCardProps) {
  const [editor, setEditor] = useState<{ isOpen: boolean; item: PaymentPlanItemRow | null }>({ isOpen: false, item: null });
  const deletePlanItem = useDeletePlanItem(property.id);
  const total = planTotal(items.map(planItemFromRow));

  return (
    <Card>
      <CardHeader
        title="Plano com a construtora ou vendedor"
        description="Sinal, mensais, balões, chaves e pós-chave. Valores nominais, sem correção por índice."
        actions={
          canEdit ? (
            <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setEditor({ isOpen: true, item: null })}>
              Adicionar
            </Button>
          ) : null
        }
      />
      {deletePlanItem.error ? <Alert tone="error">{errorMessageOf(deletePlanItem.error)}</Alert> : null}
      {items.length === 0 ? (
        <p className="text-sm text-stone-500">Nenhuma parte cadastrada. Comece pelo sinal e pelas parcelas mensais da entrada.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Tipo</th>
                <th className="px-3 py-2 text-right font-medium">Parcela</th>
                <th className="px-3 py-2 text-right font-medium">Qtd.</th>
                <th className="px-3 py-2 font-medium">Início</th>
                <th className="px-3 py-2 font-medium">Frequência</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                {canEdit ? <th className="py-2 pl-3" /> : null}
              </tr>
            </thead>
            <tbody className="tabular divide-y divide-stone-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-3">
                    <p className="font-medium text-stone-900">{PLAN_ITEM_KIND_LABELS[item.kind]}</p>
                    {item.description ? <p className="text-xs text-stone-500">{item.description}</p> : null}
                  </td>
                  <td className="px-3 py-2 text-right">{formatCurrency(item.installment_amount)}</td>
                  <td className="px-3 py-2 text-right">{item.installments_count}</td>
                  <td className="px-3 py-2">{formatDate(item.first_due_date)}</td>
                  <td className="px-3 py-2">{intervalLabel(item.interval_months, item.installments_count)}</td>
                  <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.installment_amount * item.installments_count)}</td>
                  {canEdit ? (
                    <td className="py-2 pl-3 text-right whitespace-nowrap">
                      <Button variant="ghost" size="sm" aria-label="Editar" icon={<Pencil className="size-4" />} onClick={() => setEditor({ isOpen: true, item })} />
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Excluir"
                        icon={<Trash2 className="size-4" />}
                        onClick={() => window.confirm("Excluir esta parte do plano?") && deletePlanItem.mutate(item.id)}
                      />
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-stone-200 font-semibold">
                <td className="py-2 pr-3" colSpan={5}>
                  Total do plano
                </td>
                <td className="tabular px-3 py-2 text-right">{formatCurrency(total)}</td>
                {canEdit ? <td /> : null}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      {property.down_payment && items.length > 0 && Math.abs(total - property.down_payment) > 1 ? (
        <Alert tone="info" className="mt-4">
          O plano soma {formatCurrency(total)}, mas a entrada combinada na configuração é {formatCurrency(property.down_payment)}. Confira se falta alguma parte.
        </Alert>
      ) : null}
      <PlanItemFormModal propertyId={property.id} item={editor.item} isOpen={editor.isOpen} onClose={() => setEditor({ isOpen: false, item: null })} />
    </Card>
  );
}
