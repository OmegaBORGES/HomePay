import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSuccess, supabase, unwrap } from "@/lib/supabase.ts";
import { seriesColorAt } from "@/lib/chart-palette.ts";
import type { Database, MemberRole, PropertyRow } from "@shared/database.types.ts";

type PropertyInsert = Database["public"]["Tables"]["properties"]["Insert"];
type PropertyUpdate = Database["public"]["Tables"]["properties"]["Update"];

export const propertyKeys = {
  all: ["properties"] as const,
  detail: (propertyId: string) => ["properties", propertyId] as const,
  role: (propertyId: string) => ["properties", propertyId, "role"] as const,
};

export function useProperties() {
  return useQuery({
    queryKey: propertyKeys.all,
    queryFn: async () => unwrap(await supabase.from("properties").select("*").order("created_at", { ascending: false })),
  });
}

export function useProperty(propertyId: string) {
  return useQuery({
    queryKey: propertyKeys.detail(propertyId),
    queryFn: async () => unwrap(await supabase.from("properties").select("*").eq("id", propertyId).maybeSingle()),
  });
}

export function useMemberRole(propertyId: string, userId: string) {
  return useQuery({
    queryKey: propertyKeys.role(propertyId),
    queryFn: async (): Promise<MemberRole | null> => {
      const { data } = await supabase
        .from("property_members")
        .select("role")
        .eq("property_id", propertyId)
        .eq("user_id", userId)
        .maybeSingle();
      return data?.role ?? null;
    },
  });
}

export type NewPropertyInput = {
  property: PropertyInsert;
  participantNames: string[];
  ownerUserId: string;
};

async function createPropertyWithParticipants({ property, participantNames, ownerUserId }: NewPropertyInput): Promise<PropertyRow> {
  const created = unwrap(await supabase.from("properties").insert({ ...property, owner_id: ownerUserId }).select("*").single());
  const participants = participantNames
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name, index) => ({
      property_id: created.id,
      name,
      color: seriesColorAt(index),
      user_id: index === 0 ? ownerUserId : null,
    }));
  if (participants.length > 0) {
    ensureSuccess(await supabase.from("participants").insert(participants));
  }
  return created;
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPropertyWithParticipants,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: propertyKeys.all }),
  });
}

export function useUpdateProperty(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (changes: PropertyUpdate) =>
      unwrap(await supabase.from("properties").update(changes).eq("id", propertyId).select("*").single()),
    onSuccess: (updated) => {
      queryClient.setQueryData(propertyKeys.detail(propertyId), updated);
      void queryClient.invalidateQueries({ queryKey: propertyKeys.all });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (propertyId: string) => ensureSuccess(await supabase.from("properties").delete().eq("id", propertyId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: propertyKeys.all }),
  });
}
