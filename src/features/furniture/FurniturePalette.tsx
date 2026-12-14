import { useState } from "react";
import { SelectInput } from "@/components/ui/form-controls.tsx";
import { formatNumber } from "@/lib/format.ts";
import { FURNITURE_CATALOG, FURNITURE_CATEGORY_LABELS, type CatalogFurniture, type FurnitureCategory } from "@shared/furniture-catalog.ts";

type FurniturePaletteProps = {
  onAdd: (catalogItem: CatalogFurniture) => void;
  disabled: boolean;
};

const CATEGORIES = Object.keys(FURNITURE_CATEGORY_LABELS) as FurnitureCategory[];

export function FurniturePalette({ onAdd, disabled }: FurniturePaletteProps) {
  const [category, setCategory] = useState<FurnitureCategory>("sala");
  const options = FURNITURE_CATALOG.filter((item) => item.category === category);
  return (
    <div className="flex flex-col gap-3">
      <SelectInput aria-label="Categoria de móveis" value={category} onChange={(event) => setCategory(event.target.value as FurnitureCategory)}>
        {CATEGORIES.map((key) => (
          <option key={key} value={key}>
            {FURNITURE_CATEGORY_LABELS[key]}
          </option>
        ))}
      </SelectInput>
      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-1">
        {options.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onAdd(item)}
              className="flex w-full items-center gap-2 rounded-lg border border-stone-200 px-2.5 py-1.5 text-left text-sm hover:border-brand-400 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} aria-hidden />
              <span className="flex-1 text-stone-800">{item.label}</span>
              <span className="tabular text-xs text-stone-500">
                {formatNumber(item.width)}×{formatNumber(item.depth)} m
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
