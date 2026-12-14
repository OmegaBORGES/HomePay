import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { removePropertyFile } from "@/lib/storage.ts";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { Database, PaymentWithContributions } from "@shared/database.types.ts";

type PaymentInsert = Database["public"]["Tables"]["payments"]["Insert"];

export type ContributionInput = { participantId: string; amount: number };

export type SavePaymentInput = {
  id?: string;
  payment: Omit<PaymentInsert, "property_id">;
  contributions: ContributionInput[];
};

export const paymentKeys = {
  list: (propertyId: string) => ["payments", propertyId] as const,
};

export function usePayments(propertyId: string) {
  return useQuery({
    queryKey: paymentKeys.list(propertyId),
    queryFn: async (): Promise<PaymentWithContributions[]> =>
      unwrap(
        await supabase
          .from("payments")
          .select("*, payment_contributions(*)")
          .eq("property_id", propertyId)
          .order("paid_on", { ascending: false }),
      ) as PaymentWithContributions[],
  });
}

async function upsertPayment(propertyId: string, input: SavePaymentInput): Promise<string> {
  if (input.id) {
    ensureSuccess(await supabase.from("payments").update(input.payment).eq("id", input.id));
    return input.id;
  }
  const created = unwrap(
    await supabase.from("payments").insert({ ...input.payment, property_id: propertyId }).select("id").single(),
  );
  return created.id;
}

async function replaceContributions(paymentId: string, contributions: ContributionInput[]): Promise<void> {
  ensureSuccess(await supabase.from("payment_contributions").delete().eq("payment_id", paymentId));
  const rows = contributions
    .filter((contribution) => contribution.amount > 0)
    .map((contribution) => ({ payment_id: paymentId, participant_id: contribution.participantId, amount: contribution.amount }));
  if (rows.length > 0) {
    ensureSuccess(await supabase.from("payment_contributions").insert(rows));
  }
}

export function useSavePayment(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SavePaymentInput) => {
      const paymentId = await upsertPayment(propertyId, input);
      await replaceContributions(paymentId, input.contributions);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentKeys.list(propertyId) }),
  });
}

export function useDeletePayment(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payment: PaymentWithContributions) => {
      ensureSuccess(await supabase.from("payments").delete().eq("id", payment.id));
      if (payment.receipt_path) {
        await removePropertyFile("receipts", payment.receipt_path).catch(() => undefined);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentKeys.list(propertyId) }),
  });
}
