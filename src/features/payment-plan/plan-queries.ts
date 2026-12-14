import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { AmortizationRow, Database } from "@shared/database.types.ts";

type Tables = Database["public"]["Tables"];
type PlanItemInsert = Tables["payment_plan_items"]["Insert"];
type FinancingInsert = Tables["financings"]["Insert"];
type AmortizationInsert = Tables["amortizations"]["Insert"];

export const planKeys = {
  items: (propertyId: string) => ["plan-items", propertyId] as const,
  financings: (propertyId: string) => ["financings", propertyId] as const,
  amortizations: (propertyId: string) => ["amortizations", propertyId] as const,
};

export function usePlanItems(propertyId: string) {
  return useQuery({
    queryKey: planKeys.items(propertyId),
    queryFn: async () =>
      unwrap(await supabase.from("payment_plan_items").select("*").eq("property_id", propertyId).order("first_due_date")),
  });
}

export function useSavePlanItem(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: PlanItemInsert & { id?: string }) => {
      const query = id
        ? supabase.from("payment_plan_items").update(values).eq("id", id)
        : supabase.from("payment_plan_items").insert({ ...values, property_id: propertyId });
      ensureSuccess(await query);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.items(propertyId) }),
  });
}

export function useDeletePlanItem(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (planItemId: string) =>
      ensureSuccess(await supabase.from("payment_plan_items").delete().eq("id", planItemId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.items(propertyId) }),
  });
}

export function useFinancings(propertyId: string) {
  return useQuery({
    queryKey: planKeys.financings(propertyId),
    queryFn: async () =>
      unwrap(await supabase.from("financings").select("*").eq("property_id", propertyId).order("created_at")),
  });
}

export function useSaveFinancing(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: FinancingInsert & { id?: string }) => {
      const query = id
        ? supabase.from("financings").update(values).eq("id", id)
        : supabase.from("financings").insert({ ...values, property_id: propertyId });
      ensureSuccess(await query);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.financings(propertyId) }),
  });
}

export function useDeleteFinancing(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (financingId: string) => ensureSuccess(await supabase.from("financings").delete().eq("id", financingId)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: planKeys.financings(propertyId) });
      void queryClient.invalidateQueries({ queryKey: planKeys.amortizations(propertyId) });
    },
  });
}

export function useAmortizations(propertyId: string, financingIds: string[]) {
  return useQuery({
    queryKey: [...planKeys.amortizations(propertyId), financingIds],
    enabled: financingIds.length > 0,
    queryFn: async (): Promise<AmortizationRow[]> =>
      unwrap(await supabase.from("amortizations").select("*").in("financing_id", financingIds).order("paid_on")),
  });
}

export function useSaveAmortization(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: AmortizationInsert) => ensureSuccess(await supabase.from("amortizations").insert(values)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.amortizations(propertyId) }),
  });
}

export function useDeleteAmortization(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (amortizationId: string) =>
      ensureSuccess(await supabase.from("amortizations").delete().eq("id", amortizationId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.amortizations(propertyId) }),
  });
}
