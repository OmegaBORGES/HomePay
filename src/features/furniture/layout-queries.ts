import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { FurnitureLayoutRow, LayoutSource } from "@shared/database.types.ts";
import type { PlacedFurniture } from "@shared/floor-plan.ts";

export const layoutKeys = {
  list: (floorPlanId: string) => ["furniture-layouts", floorPlanId] as const,
  byProperty: (propertyId: string) => ["furniture-layouts", "property", propertyId] as const,
};

export type NewLayoutInput = {
  name: string;
  source: LayoutSource;
  requestSummary: string | null;
  items: PlacedFurniture[];
};

export function useLayouts(floorPlanId: string | null) {
  return useQuery({
    queryKey: layoutKeys.list(floorPlanId ?? "none"),
    enabled: Boolean(floorPlanId),
    queryFn: async () =>
      unwrap(await supabase.from("furniture_layouts").select("*").eq("floor_plan_id", floorPlanId ?? "").order("created_at", { ascending: false })),
  });
}

export function useCreateLayout(floorPlanId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewLayoutInput): Promise<FurnitureLayoutRow> =>
      unwrap(
        await supabase
          .from("furniture_layouts")
          .insert({ floor_plan_id: floorPlanId, name: input.name, source: input.source, request_summary: input.requestSummary, items: input.items })
          .select("*")
          .single(),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: layoutKeys.list(floorPlanId) }),
  });
}

export function useUpdateLayout(floorPlanId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name, items }: { id: string; name: string; items: PlacedFurniture[] }) =>
      ensureSuccess(await supabase.from("furniture_layouts").update({ name, items }).eq("id", id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: layoutKeys.list(floorPlanId) }),
  });
}

export function useDeleteLayout(floorPlanId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (layoutId: string) => ensureSuccess(await supabase.from("furniture_layouts").delete().eq("id", layoutId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: layoutKeys.list(floorPlanId) }),
  });
}
