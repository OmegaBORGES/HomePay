import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_INK } from "@/lib/chart-palette.ts";
import { formatCompactCurrency, formatCurrency } from "@/lib/format.ts";
import { AXIS_LINE, AXIS_TICK, LEGEND_STYLE, TOOLTIP_CONTENT_STYLE, legendOrderOf } from "./chart-styles.ts";

export type BarSeries = {
  key: string;
  label: string;
  color: string;
};

type StackedBarChartProps = {
  rows: Record<string, number | string>[];
  series: BarSeries[];
  xKey: string;
  ariaLabel: string;
};

export function StackedBarChart({ rows, series, xKey, ariaLabel }: StackedBarChartProps) {
  const labels = new Map(series.map((entry) => [entry.key, entry.label]));
  const showLegend = series.length > 1;
  return (
    <div role="img" aria-label={ariaLabel} className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 8 }} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke={CHART_INK.gridline} />
          <XAxis dataKey={xKey} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={72} tickFormatter={(value: number) => formatCompactCurrency(value)} />
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            formatter={(value, name) => [formatCurrency(Number(value)), labels.get(String(name)) ?? String(name)]}
            cursor={{ fill: "rgba(11,11,11,0.04)" }}
          />
          {showLegend ? (
            <Legend
              verticalAlign="top"
              align="left"
              iconType="square"
              wrapperStyle={LEGEND_STYLE}
              itemSorter={legendOrderOf(series.map((entry) => entry.key))}
              formatter={(value) => <span style={{ color: CHART_INK.secondary }}>{labels.get(String(value)) ?? value}</span>}
            />
          ) : null}
          {series.map((entry, index) => (
            <Bar
              key={entry.key}
              dataKey={entry.key}
              stackId="total"
              fill={entry.color}
              stroke={CHART_INK.surface}
              strokeWidth={2}
              radius={index === series.length - 1 ? [4, 4, 0, 0] : 0}
              maxBarSize={36}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
