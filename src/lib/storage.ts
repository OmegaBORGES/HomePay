import { useQuery } from "@tanstack/react-query";
import { ensureSuccess, supabase } from "./supabase.ts";

export type StorageBucket = "receipts" | "floor-plans" | "media";

const SIGNED_URL_TTL_SECONDS = 60 * 60;

function safeFileName(fileName: string): string {
  const normalized = fileName.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const cleaned = normalized.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned.slice(-80) || "arquivo";
}

export async function uploadPropertyFile(
  bucket: StorageBucket,
  propertyId: string,
  file: Blob,
  fileName: string,
): Promise<string> {
  const path = `${propertyId}/${crypto.randomUUID()}-${safeFileName(fileName)}`;
  const result = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  ensureSuccess(result);
  return path;
}

export async function removePropertyFile(bucket: StorageBucket, path: string): Promise<void> {
  ensureSuccess(await supabase.storage.from(bucket).remove([path]));
}

export async function createSignedFileUrl(bucket: StorageBucket, path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error || !data) {
    throw new Error(error?.message ?? "Não foi possível abrir o arquivo.");
  }
  return data.signedUrl;
}

export function useSignedFileUrl(bucket: StorageBucket, path: string | null) {
  return useQuery({
    queryKey: ["signed-url", bucket, path],
    queryFn: () => createSignedFileUrl(bucket, path as string),
    enabled: Boolean(path),
    staleTime: (SIGNED_URL_TTL_SECONDS - 300) * 1000,
  });
}

export async function openStoredFile(bucket: StorageBucket, path: string): Promise<void> {
  window.open(await createSignedFileUrl(bucket, path), "_blank", "noopener,noreferrer");
}
