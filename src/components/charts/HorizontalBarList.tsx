import { formatCurrency, formatPercent } from "@/lib/format.ts";

export type BarListItem = {
  key: string;
  label: string;
  value: number;
  color: string;
};

type HorizontalBarListProps = {
  items: BarListItem[];
  ariaLabel: string;
};

export function HorizontalBarList({ items, ariaLabel }: HorizontalBarListProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const max = Math.max(...items.map((item) => item.value), 0);
  return (
    <ul aria-label={ariaLabel} className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.key} className="group" title={`${item.label}: ${formatCurrency(item.value)}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="text-stone-700">{item.label}</span>
            <span className="tabular text-stone-900">
              {formatCurrency(item.value)}
              <span className="ml-2 text-xs text-stone-500">{formatPercent(total > 0 ? item.value / total : 0)}</span>
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-stone-100">
            <div
              className="h-full rounded-r-[4px] transition-all group-hover:opacity-80"
              style={{ width: `${max > 0 ? (item.value / max) * 100 : 0}%`, backgroundColor: item.color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
