import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import type { Database, MemberRole } from "@shared/database.types.ts";

type ParticipantInsert = Database["public"]["Tables"]["participants"]["Insert"];

export const participantKeys = {
  list: (propertyId: string) => ["participants", propertyId] as const,
  invites: (propertyId: string) => ["invites", propertyId] as const,
  members: (propertyId: string) => ["members", propertyId] as const,
};

export function useParticipants(propertyId: string) {
  return useQuery({
    queryKey: participantKeys.list(propertyId),
    queryFn: async () =>
      unwrap(await supabase.from("participants").select("*").eq("property_id", propertyId).order("created_at")),
  });
}

export function useSaveParticipant(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: ParticipantInsert & { id?: string }) => {
      const query = id
        ? supabase.from("participants").update(values).eq("id", id)
        : supabase.from("participants").insert({ ...values, property_id: propertyId });
      ensureSuccess(await query);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: participantKeys.list(propertyId) }),
  });
}

export function useDeleteParticipant(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (participantId: string) =>
      ensureSuccess(await supabase.from("participants").delete().eq("id", participantId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: participantKeys.list(propertyId) }),
  });
}

export function useInvites(propertyId: string, enabled: boolean) {
  return useQuery({
    queryKey: participantKeys.invites(propertyId),
    enabled,
    queryFn: async () =>
      unwrap(await supabase.from("property_invites").select("*").eq("property_id", propertyId).order("created_at")),
  });
}

export function useCreateInvite(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ email, role }: { email: string; role: Exclude<MemberRole, "owner"> }) =>
      ensureSuccess(
        await supabase
          .from("property_invites")
          .upsert({ property_id: propertyId, email: email.trim().toLowerCase(), role }, { onConflict: "property_id,email" }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: participantKeys.invites(propertyId) }),
  });
}

export function useDeleteInvite(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (inviteId: string) => ensureSuccess(await supabase.from("property_invites").delete().eq("id", inviteId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: participantKeys.invites(propertyId) }),
  });
}

export function useMembers(propertyId: string) {
  return useQuery({
    queryKey: participantKeys.members(propertyId),
    queryFn: async () => unwrap(await supabase.from("property_members").select("*").eq("property_id", propertyId)),
  });
}
