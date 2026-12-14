import type { FloorPlanRoom, PlacedFurniture } from "./floor-plan.ts";
import type { PaymentCategory, PlanItemKind } from "./payment-categories.ts";

type IsoTimestamp = string;
type IsoDate = string;

type TableShape<Row, InsertRequired extends keyof Row, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: Pick<Row, InsertRequired> & Partial<Omit<Row, InsertRequired>>;
  Update: Partial<Row>;
  Relationships: Relationships;
};

export type PropertyKind = "apartamento" | "casa" | "outro";
export type PropertyStage = "pesquisando" | "na_planta" | "em_obras" | "pronto" | "quitado";
export type PropertyOwnership = "individual" | "casal" | "grupo";
export type CorrectionIndex = "INCC" | "IPCA" | "IGPM" | "TR" | "NENHUM";
export type MemberRole = "owner" | "editor" | "viewer";
export type AmortizationSystem = "SAC" | "PRICE";
export type AmortizationStrategy = "prazo" | "parcela";
export type MediaKind = "video_decorado" | "foto" | "documento";
export type ChatChannel = "assistente" | "moveis";
export type ChatRole = "user" | "assistant";
export type LayoutSource = "manual" | "assistente";

export type PropertyRow = {
  id: string;
  owner_id: string;
  name: string;
  kind: PropertyKind;
  stage: PropertyStage;
  ownership: PropertyOwnership;
  address: string | null;
  developer: string | null;
  private_area_m2: number | null;
  total_price: number | null;
  down_payment: number | null;
  keys_date: IsoDate | null;
  correction_index: CorrectionIndex;
  notes: string | null;
  created_at: IsoTimestamp;
  updated_at: IsoTimestamp;
};

export type PropertyMemberRow = {
  property_id: string;
  user_id: string;
  role: MemberRole;
  created_at: IsoTimestamp;
};

export type ParticipantRow = {
  id: string;
  property_id: string;
  name: string;
  email: string | null;
  user_id: string | null;
  color: string;
  monthly_income: number | null;
  created_at: IsoTimestamp;
};

export type PropertyInviteRow = {
  id: string;
  property_id: string;
  email: string;
  role: Exclude<MemberRole, "owner">;
  invited_by: string | null;
  accepted_at: IsoTimestamp | null;
  created_at: IsoTimestamp;
};

export type PaymentPlanItemRow = {
  id: string;
  property_id: string;
  kind: PlanItemKind;
  description: string | null;
  installment_amount: number;
  installments_count: number;
  first_due_date: IsoDate;
  interval_months: number;
  created_at: IsoTimestamp;
};

export type FinancingRow = {
  id: string;
  property_id: string;
  bank: string;
  financed_amount: number;
  annual_interest_rate: number;
  term_months: number;
  amortization_system: AmortizationSystem;
  first_due_date: IsoDate;
  fgts_amount: number;
  monthly_insurance: number;
  monthly_fee: number;
  created_at: IsoTimestamp;
  updated_at: IsoTimestamp;
};

export type AmortizationRow = {
  id: string;
  financing_id: string;
  paid_on: IsoDate;
  amount: number;
  strategy: AmortizationStrategy;
  created_at: IsoTimestamp;
};

export type PaymentRow = {
  id: string;
  property_id: string;
  paid_on: IsoDate;
  amount: number;
  category: PaymentCategory;
  description: string | null;
  plan_item_id: string | null;
  receipt_path: string | null;
  created_by: string | null;
  created_at: IsoTimestamp;
};

export type PaymentContributionRow = {
  payment_id: string;
  participant_id: string;
  amount: number;
};

export type FloorPlanRow = {
  id: string;
  property_id: string;
  name: string;
  image_path: string;
  image_width: number;
  image_height: number;
  pixels_per_meter: number | null;
  rooms: FloorPlanRoom[];
  created_at: IsoTimestamp;
  updated_at: IsoTimestamp;
};

export type FurnitureLayoutRow = {
  id: string;
  floor_plan_id: string;
  name: string;
  source: LayoutSource;
  request_summary: string | null;
  items: PlacedFurniture[];
  created_at: IsoTimestamp;
  updated_at: IsoTimestamp;
};

export type MediaAssetRow = {
  id: string;
  property_id: string;
  kind: MediaKind;
  title: string;
  storage_path: string | null;
  external_url: string | null;
  created_at: IsoTimestamp;
};

export type ChatMessageRow = {
  id: string;
  user_id: string;
  property_id: string | null;
  floor_plan_id: string | null;
  channel: ChatChannel;
  role: ChatRole;
  content: string;
  layout_id: string | null;
  created_at: IsoTimestamp;
};

type ContributionToPayment = {
  foreignKeyName: "payment_contributions_payment_id_fkey";
  columns: ["payment_id"];
  isOneToOne: false;
  referencedRelation: "payments";
  referencedColumns: ["id"];
};

export type PaymentWithContributions = PaymentRow & { payment_contributions: PaymentContributionRow[] };

export type Database = {
  public: {
    Tables: {
      properties: TableShape<PropertyRow, "name">;
      property_members: TableShape<PropertyMemberRow, "property_id" | "user_id">;
      participants: TableShape<ParticipantRow, "property_id" | "name">;
      property_invites: TableShape<PropertyInviteRow, "property_id" | "email">;
      payment_plan_items: TableShape<
        PaymentPlanItemRow,
        "property_id" | "kind" | "installment_amount" | "first_due_date"
      >;
      financings: TableShape<
        FinancingRow,
        "property_id" | "bank" | "financed_amount" | "annual_interest_rate" | "term_months" | "first_due_date"
      >;
      amortizations: TableShape<AmortizationRow, "financing_id" | "paid_on" | "amount">;
      payments: TableShape<PaymentRow, "property_id" | "paid_on" | "amount" | "category">;
      payment_contributions: TableShape<
        PaymentContributionRow,
        "payment_id" | "participant_id" | "amount",
        [ContributionToPayment]
      >;
      floor_plans: TableShape<FloorPlanRow, "property_id" | "image_path" | "image_width" | "image_height">;
      furniture_layouts: TableShape<FurnitureLayoutRow, "floor_plan_id" | "name">;
      media_assets: TableShape<MediaAssetRow, "property_id" | "kind" | "title">;
      chat_messages: TableShape<ChatMessageRow, "channel" | "role" | "content">;
    };
    Views: Record<never, never>;
    Functions: {
      accept_property_invites: { Args: Record<PropertyKey, never>; Returns: number };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
