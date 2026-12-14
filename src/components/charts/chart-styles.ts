import { CHART_INK } from "@/lib/chart-palette.ts";

export const AXIS_TICK = { fill: CHART_INK.secondary, fontSize: 12 } as const;

export const AXIS_LINE = { stroke: CHART_INK.baseline } as const;

export const TOOLTIP_CONTENT_STYLE = {
  borderRadius: 8,
  border: "1px solid rgba(11,11,11,0.10)",
  boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
  fontSize: 12,
  color: CHART_INK.primary,
} as const;

export const LEGEND_STYLE = { fontSize: 12, color: CHART_INK.secondary, paddingBottom: 16 } as const;

export function legendOrderOf(seriesKeys: string[]): (item: { dataKey?: unknown }) => number {
  const positions = new Map(seriesKeys.map((key, index) => [key, index]));
  return (item) => positions.get(String(item.dataKey)) ?? seriesKeys.length;
}
