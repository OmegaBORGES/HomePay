import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_INK, SEQUENTIAL_BLUE } from "@/lib/chart-palette.ts";
import { formatCompactCurrency, formatCurrency } from "@/lib/format.ts";
import { AXIS_LINE, AXIS_TICK, TOOLTIP_CONTENT_STYLE } from "./chart-styles.ts";

export type BalancePoint = {
  label: string;
  balance: number;
};

type BalanceAreaChartProps = {
  points: BalancePoint[];
  ariaLabel: string;
};

export function BalanceAreaChart({ points, ariaLabel }: BalanceAreaChartProps) {
  return (
    <div role="img" aria-label={ariaLabel} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid vertical={false} stroke={CHART_INK.gridline} />
          <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} minTickGap={24} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={72} tickFormatter={(value: number) => formatCompactCurrency(value)} />
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            formatter={(value) => [formatCurrency(Number(value)), "Saldo devedor"]}
            cursor={{ stroke: CHART_INK.baseline }}
          />
          <Area
            type="monotone"
            dataKey="balance"
            stroke={SEQUENTIAL_BLUE.medium}
            strokeWidth={2}
            fill={SEQUENTIAL_BLUE.light}
            fillOpacity={0.35}
            activeDot={{ r: 4, stroke: CHART_INK.surface, strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
