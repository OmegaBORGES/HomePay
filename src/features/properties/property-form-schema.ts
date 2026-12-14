import { z } from "zod";
import type { Database, PropertyRow } from "@shared/database.types.ts";

type PropertyUpdate = Database["public"]["Tables"]["properties"]["Update"];

export const PropertyFormSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome ao imóvel.").max(120),
  kind: z.enum(["apartamento", "casa", "outro"]),
  stage: z.enum(["pesquisando", "na_planta", "em_obras", "pronto", "quitado"]),
  ownership: z.enum(["individual", "casal", "grupo"]),
  address: z.string().max(200),
  developer: z.string().max(120),
  private_area_m2: z.number().positive("A área precisa ser maior que zero.").nullable(),
  total_price: z.number().min(0).nullable(),
  down_payment: z.number().min(0).nullable(),
  keys_date: z.string(),
  correction_index: z.enum(["INCC", "IPCA", "IGPM", "TR", "NENHUM"]),
  notes: z.string().max(2000),
});

export type PropertyFormValues = z.infer<typeof PropertyFormSchema>;

export const EMPTY_PROPERTY_FORM: PropertyFormValues = {
  name: "",
  kind: "apartamento",
  stage: "na_planta",
  ownership: "individual",
  address: "",
  developer: "",
  private_area_m2: null,
  total_price: null,
  down_payment: null,
  keys_date: "",
  correction_index: "INCC",
  notes: "",
};

function blankToNull(value: string): string | null {
  return value.trim() === "" ? null : value.trim();
}

export function propertyFormToRow(values: PropertyFormValues): PropertyUpdate {
  return {
    ...values,
    address: blankToNull(values.address),
    developer: blankToNull(values.developer),
    keys_date: blankToNull(values.keys_date),
    notes: blankToNull(values.notes),
  };
}

export function propertyRowToForm(property: PropertyRow): PropertyFormValues {
  return {
    name: property.name,
    kind: property.kind,
    stage: property.stage,
    ownership: property.ownership,
    address: property.address ?? "",
    developer: property.developer ?? "",
    private_area_m2: property.private_area_m2,
    total_price: property.total_price,
    down_payment: property.down_payment,
    keys_date: property.keys_date ?? "",
    correction_index: property.correction_index,
    notes: property.notes ?? "",
  };
}
