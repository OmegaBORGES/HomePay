import { SelectInput } from "@/components/ui/form-controls.tsx";
import type { FloorPlanRow } from "@shared/database.types.ts";

type PlanSelectorProps = {
  plans: FloorPlanRow[];
  selectedId: string;
  onSelect: (planId: string) => void;
};

export function PlanSelector({ plans, selectedId, onSelect }: PlanSelectorProps) {
  if (plans.length < 2) {
    return null;
  }
  return (
    <SelectInput aria-label="Escolher planta" className="w-64" value={selectedId} onChange={(event) => onSelect(event.target.value)}>
      {plans.map((plan) => (
        <option key={plan.id} value={plan.id}>
          {plan.name}
        </option>
      ))}
    </SelectInput>
  );
}
