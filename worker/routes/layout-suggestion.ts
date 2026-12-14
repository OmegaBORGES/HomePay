import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { clamp } from "@/domain/floor-plan-geometry.ts";
import type { FloorPlanRow } from "@shared/database.types.ts";
import { footprintOf, normalizeRotation, roomToMeters, type PlacedFurniture } from "@shared/floor-plan.ts";
import { FURNITURE_CATALOG, findCatalogFurniture } from "@shared/furniture-catalog.ts";
import { authenticate, type UserSupabaseClient } from "../auth.ts";
import { CLAUDE_MODEL, REFUSAL_MESSAGE, SERVER_SIDE_FALLBACK_BETA, createClaudeClient, httpErrorFromClaude } from "../claude.ts";
import { HttpError, jsonResponse, readJsonBody } from "../http.ts";
import { LAYOUT_INSTRUCTIONS, floorPlanContextBlock } from "../prompts/layout-instructions.ts";
import { ConversationSchema, type Conversation } from "./chat-messages.ts";

const LayoutRequestSchema = z.object({
  floorPlanId: z.uuid(),
  baseLayoutId: z.uuid().nullable(),
  messages: ConversationSchema,
});

const catalogIds = FURNITURE_CATALOG.map((item) => item.id) as [string, ...string[]];

const LayoutSuggestionSchema = z.object({
  reply: z.string(),
  creates_new_layout: z.boolean(),
  layout_name: z.string(),
  items: z.array(
    z.object({
      catalog_id: z.enum(catalogIds),
      room_id: z.string(),
      center_x: z.number(),
      center_y: z.number(),
      rotation: z.enum(["0", "90", "180", "270"]),
    }),
  ),
});

type LayoutSuggestion = z.infer<typeof LayoutSuggestionSchema>;

type PlanGeometry = {
  plan: FloorPlanRow;
  pixelsPerMeter: number;
  widthMeters: number;
  depthMeters: number;
};

async function loadPlanGeometry(supabase: UserSupabaseClient, floorPlanId: string): Promise<PlanGeometry> {
  const { data: plan } = await supabase.from("floor_plans").select("*").eq("id", floorPlanId).maybeSingle();
  if (!plan) {
    throw new HttpError(404, "Planta não encontrada.");
  }
  if (!plan.pixels_per_meter || plan.rooms.length === 0) {
    throw new HttpError(422, "Antes de pedir sugestões, calibre a escala e desenhe os cômodos da planta.");
  }
  return {
    plan,
    pixelsPerMeter: plan.pixels_per_meter,
    widthMeters: plan.image_width / plan.pixels_per_meter,
    depthMeters: plan.image_height / plan.pixels_per_meter,
  };
}

async function loadLayoutItems(supabase: UserSupabaseClient, layoutId: string | null): Promise<PlacedFurniture[]> {
  if (!layoutId) {
    return [];
  }
  const { data } = await supabase.from("furniture_layouts").select("items").eq("id", layoutId).maybeSingle();
  return data?.items ?? [];
}

function toPlacedFurniture(suggestion: LayoutSuggestion, geometry: PlanGeometry): PlacedFurniture[] {
  const roomIds = new Set(geometry.plan.rooms.map((room) => room.id));
  return suggestion.items.flatMap((item) => {
    const catalogItem = findCatalogFurniture(item.catalog_id);
    if (!catalogItem) {
      return [];
    }
    const rotation = normalizeRotation(Number(item.rotation));
    const footprint = footprintOf({ width: catalogItem.width, depth: catalogItem.depth, rotation });
    return [
      {
        id: crypto.randomUUID(),
        catalogId: catalogItem.id,
        label: catalogItem.label,
        x: clamp(item.center_x, footprint.width / 2, geometry.widthMeters - footprint.width / 2),
        y: clamp(item.center_y, footprint.depth / 2, geometry.depthMeters - footprint.depth / 2),
        width: catalogItem.width,
        depth: catalogItem.depth,
        height: catalogItem.height,
        rotation,
        roomId: roomIds.has(item.room_id) ? item.room_id : null,
      },
    ];
  });
}

async function requestSuggestion(env: Env, contextText: string, messages: Conversation): Promise<LayoutSuggestion | null> {
  const response = await createClaudeClient(env).beta.messages.parse({
    model: CLAUDE_MODEL,
    max_tokens: 16000,
    betas: [SERVER_SIDE_FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "high", format: betaZodOutputFormat(LayoutSuggestionSchema) },
    system: [
      { type: "text", text: LAYOUT_INSTRUCTIONS, cache_control: { type: "ephemeral" } },
      { type: "text", text: contextText },
    ],
    messages,
  });
  if (response.stop_reason === "refusal") {
    return null;
  }
  return response.parsed_output ?? null;
}

export async function handleLayoutSuggestion(request: Request, env: Env): Promise<Response> {
  const { supabase } = await authenticate(request, env);
  const body = await readJsonBody(request, LayoutRequestSchema);
  const geometry = await loadPlanGeometry(supabase, body.floorPlanId);
  const currentItems = await loadLayoutItems(supabase, body.baseLayoutId);
  const rooms = geometry.plan.rooms.map((room) => roomToMeters(room, geometry.pixelsPerMeter));
  const contextText = floorPlanContextBlock(geometry.widthMeters, geometry.depthMeters, rooms, currentItems);
  const suggestion = await requestSuggestion(env, contextText, body.messages).catch((error: unknown) => {
    throw httpErrorFromClaude(error, "layout_suggestion");
  });
  if (!suggestion) {
    return jsonResponse({ reply: REFUSAL_MESSAGE, createsNewLayout: false, layoutName: "", items: [] });
  }
  return jsonResponse({
    reply: suggestion.reply,
    createsNewLayout: suggestion.creates_new_layout,
    layoutName: suggestion.layout_name.slice(0, 80) || "Sugestão do assistente",
    items: suggestion.creates_new_layout ? toPlacedFurniture(suggestion, geometry) : [],
  });
}
