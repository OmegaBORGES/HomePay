import { useSearchParams } from "react-router";
import type { FloorPlanRow } from "@shared/database.types.ts";

export function useSelectedPlan(plans: FloorPlanRow[] | undefined) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get("planta");
  const selected = plans?.find((plan) => plan.id === requestedId) ?? plans?.[0] ?? null;
  const selectPlan = (planId: string) => setSearchParams((current) => {
    const next = new URLSearchParams(current);
    next.set("planta", planId);
    return next;
  });
  return { selected, selectPlan };
}
