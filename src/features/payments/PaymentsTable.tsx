import { Paperclip, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { Badge } from "@/components/ui/display.tsx";
import { formatCurrency, formatDate } from "@/lib/format.ts";
import { openStoredFile } from "@/lib/storage.ts";
import type { ParticipantRow, PaymentWithContributions } from "@shared/database.types.ts";
import { PAYMENT_CATEGORY_LABELS } from "@shared/payment-categories.ts";

type PaymentsTableProps = {
  payments: PaymentWithContributions[];
  participants: ParticipantRow[];
  canEdit: boolean;
  onEdit: (payment: PaymentWithContributions) => void;
  onDelete: (payment: PaymentWithContributions) => void;
};

function Contributors({ payment, participants }: { payment: PaymentWithContributions; participants: ParticipantRow[] }) {
  if (payment.payment_contributions.length === 0) {
    return <span className="text-xs text-stone-400">Não atribuído</span>;
  }
  return (
    <ul className="flex flex-col gap-0.5">
      {payment.payment_contributions.map((contribution) => {
        const participant = participants.find((candidate) => candidate.id === contribution.participant_id);
        return (
          <li key={contribution.participant_id} className="flex items-center gap-1.5 text-xs text-stone-600">
            <span className="size-2 rounded-full" style={{ backgroundColor: participant?.color ?? "#a8a29e" }} aria-hidden />
            {participant?.name ?? "Removido"}
            {payment.payment_contributions.length > 1 ? <span className="tabular text-stone-400">{formatCurrency(contribution.amount)}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function PaymentsTable({ payments, participants, canEdit, onEdit, onDelete }: PaymentsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase tracking-wide text-stone-500">
          <tr>
            <th className="py-2 pr-3 font-medium">Data</th>
            <th className="px-3 py-2 font-medium">Descrição</th>
            <th className="px-3 py-2 font-medium">Quem pagou</th>
            <th className="px-3 py-2 text-right font-medium">Valor</th>
            <th className="py-2 pl-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {payments.map((payment) => (
            <tr key={payment.id} className="align-top">
              <td className="tabular py-3 pr-3 whitespace-nowrap text-stone-600">{formatDate(payment.paid_on)}</td>
              <td className="px-3 py-3">
                <p className="font-medium text-stone-900">{payment.description || PAYMENT_CATEGORY_LABELS[payment.category]}</p>
                <Badge>{PAYMENT_CATEGORY_LABELS[payment.category]}</Badge>
              </td>
              <td className="px-3 py-3">
                <Contributors payment={payment} participants={participants} />
              </td>
              <td className="tabular px-3 py-3 text-right font-medium whitespace-nowrap">{formatCurrency(payment.amount)}</td>
              <td className="py-3 pl-3 text-right whitespace-nowrap">
                {payment.receipt_path ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Abrir comprovante"
                    icon={<Paperclip className="size-4" />}
                    onClick={() => void openStoredFile("receipts", payment.receipt_path as string)}
                  />
                ) : null}
                {canEdit ? (
                  <>
                    <Button variant="ghost" size="sm" aria-label="Editar pagamento" icon={<Pencil className="size-4" />} onClick={() => onEdit(payment)} />
                    <Button variant="ghost" size="sm" aria-label="Excluir pagamento" icon={<Trash2 className="size-4" />} onClick={() => onDelete(payment)} />
                  </>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
