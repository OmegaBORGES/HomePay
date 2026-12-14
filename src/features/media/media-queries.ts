import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { removePropertyFile, uploadPropertyFile } from "@/lib/storage.ts";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { MediaAssetRow, MediaKind } from "@shared/database.types.ts";

export const mediaKeys = {
  list: (propertyId: string) => ["media", propertyId] as const,
};

export type NewMediaInput = {
  kind: MediaKind;
  title: string;
  file: File | null;
  externalUrl: string | null;
};

export function useMediaAssets(propertyId: string) {
  return useQuery({
    queryKey: mediaKeys.list(propertyId),
    queryFn: async () => unwrap(await supabase.from("media_assets").select("*").eq("property_id", propertyId).order("created_at", { ascending: false })),
  });
}

export function useCreateMediaAsset(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewMediaInput) => {
      const storagePath = input.file ? await uploadPropertyFile("media", propertyId, input.file, input.file.name) : null;
      ensureSuccess(
        await supabase
          .from("media_assets")
          .insert({ property_id: propertyId, kind: input.kind, title: input.title, storage_path: storagePath, external_url: storagePath ? null : input.externalUrl }),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mediaKeys.list(propertyId) }),
  });
}

export function useDeleteMediaAsset(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (asset: MediaAssetRow) => {
      ensureSuccess(await supabase.from("media_assets").delete().eq("id", asset.id));
      if (asset.storage_path) await removePropertyFile("media", asset.storage_path).catch(() => undefined);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mediaKeys.list(propertyId) }),
  });
}
