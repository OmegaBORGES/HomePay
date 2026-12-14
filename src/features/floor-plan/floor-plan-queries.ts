import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { removePropertyFile, uploadPropertyFile } from "@/lib/storage.ts";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import type { FloorPlanRoom } from "@shared/floor-plan.ts";

export const floorPlanKeys = {
  list: (propertyId: string) => ["floor-plans", propertyId] as const,
};

export type PreparedPlanImage = {
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
};

export function useFloorPlans(propertyId: string) {
  return useQuery({
    queryKey: floorPlanKeys.list(propertyId),
    queryFn: async () => unwrap(await supabase.from("floor_plans").select("*").eq("property_id", propertyId).order("created_at")),
  });
}

export function useCreateFloorPlan(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ image, name }: { image: PreparedPlanImage; name: string }): Promise<FloorPlanRow> => {
      const imagePath = await uploadPropertyFile("floor-plans", propertyId, image.blob, image.fileName);
      return unwrap(
        await supabase
          .from("floor_plans")
          .insert({ property_id: propertyId, name, image_path: imagePath, image_width: image.width, image_height: image.height })
          .select("*")
          .single(),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: floorPlanKeys.list(propertyId) }),
  });
}

export function useUpdateFloorPlan(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rooms, pixelsPerMeter, name }: { id: string; rooms: FloorPlanRoom[]; pixelsPerMeter: number | null; name: string }) =>
      ensureSuccess(await supabase.from("floor_plans").update({ rooms, pixels_per_meter: pixelsPerMeter, name }).eq("id", id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: floorPlanKeys.list(propertyId) }),
  });
}

export function useDeleteFloorPlan(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (plan: FloorPlanRow) => {
      ensureSuccess(await supabase.from("floor_plans").delete().eq("id", plan.id));
      await removePropertyFile("floor-plans", plan.image_path).catch(() => undefined);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: floorPlanKeys.list(propertyId) }),
  });
}
