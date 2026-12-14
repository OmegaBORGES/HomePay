import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_INK } from "@/lib/chart-palette.ts";
import { formatCompactCurrency, formatCurrency } from "@/lib/format.ts";
import { AXIS_LINE, AXIS_TICK, LEGEND_STYLE, TOOLTIP_CONTENT_STYLE, legendOrderOf } from "./chart-styles.ts";

export type LineSeries = {
  key: string;
  label: string;
  color: string;
};

type MultiLineChartProps = {
  rows: Record<string, number | string>[];
  series: LineSeries[];
  xKey: string;
  ariaLabel: string;
};

export function MultiLineChart({ rows, series, xKey, ariaLabel }: MultiLineChartProps) {
  const labels = new Map(series.map((entry) => [entry.key, entry.label]));
  return (
    <div role="img" aria-label={ariaLabel} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid vertical={false} stroke={CHART_INK.gridline} />
          <XAxis dataKey={xKey} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} minTickGap={24} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={72} tickFormatter={(value: number) => formatCompactCurrency(value)} />
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            formatter={(value, name) => [formatCurrency(Number(value)), labels.get(String(name)) ?? String(name)]}
            cursor={{ stroke: CHART_INK.baseline }}
          />
          <Legend
            verticalAlign="top"
            align="left"
            iconType="plainline"
            wrapperStyle={LEGEND_STYLE}
            itemSorter={legendOrderOf(series.map((entry) => entry.key))}
            formatter={(value) => <span style={{ color: CHART_INK.secondary }}>{labels.get(String(value)) ?? value}</span>}
          />
          {series.map((entry) => (
            <Line
              key={entry.key}
              type="monotone"
              dataKey={entry.key}
              stroke={entry.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: CHART_INK.surface, strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
