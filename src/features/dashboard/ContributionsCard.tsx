import { useMemo, useState } from "react";
import { HorizontalBarList } from "@/components/charts/HorizontalBarList.tsx";
import { StackedBarChart } from "@/components/charts/StackedBarChart.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { Card, CardHeader } from "@/components/ui/Card.tsx";
import { participantShares } from "@/domain/contributions.ts";
import { formatCurrency } from "@/lib/format.ts";
import type { ParticipantRow, PaymentWithContributions } from "@shared/database.types.ts";
import { contributionRecordsFromPayments, contributionSeries, monthlyContributionRows } from "./dashboard-data.ts";

const MONTHS_SHOWN = 12;

type ContributionsCardProps = {
  participants: ParticipantRow[];
  payments: PaymentWithContributions[];
};

export function ContributionsCard({ participants, payments }: ContributionsCardProps) {
  const [showTable, setShowTable] = useState(false);
  const { series, rows, shares } = useMemo(() => {
    const records = contributionRecordsFromPayments(payments);
    const chartSeries = contributionSeries(participants, records);
    return {
      series: chartSeries,
      rows: monthlyContributionRows(records, chartSeries, MONTHS_SHOWN),
      shares: participantShares(records),
    };
  }, [participants, payments]);
  const colorByKey = new Map(series.map((entry) => [entry.key, entry]));

  if (rows.length === 0) {
    return (
      <Card>
        <CardHeader title="Contribuições por mês" />
        <p className="text-sm text-stone-500">Registre pagamentos para ver quanto cada pessoa contribuiu mês a mês.</p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Contribuições por mês"
        description={`Últimos ${Math.min(rows.length, MONTHS_SHOWN)} meses com pagamentos registrados.`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => setShowTable((current) => !current)}>
            {showTable ? "Ver gráfico" : "Ver tabela"}
          </Button>
        }
      />
      {showTable ? (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="py-2 pr-3 text-left font-medium">Mês</th>
                {series.map((entry) => (
                  <th key={entry.key} className="px-3 py-2 font-medium">
                    {entry.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular divide-y divide-stone-100">
              {rows.map((row) => (
                <tr key={String(row.month)}>
                  <td className="py-2 pr-3 text-left">{row.month}</td>
                  {series.map((entry) => (
                    <td key={entry.key} className="px-3 py-2">
                      {formatCurrency(Number(row[entry.key]))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <StackedBarChart rows={rows} series={series} xKey="month" ariaLabel="Contribuições mensais por participante" />
      )}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold text-stone-900">Total por pessoa</h3>
        <HorizontalBarList
          ariaLabel="Total contribuído por participante"
          items={shares.map((share) => ({
            key: share.participantId,
            label: colorByKey.get(share.participantId)?.label ?? "Removido",
            value: share.total,
            color: colorByKey.get(share.participantId)?.color ?? "#a8a29e",
          }))}
        />
      </div>
    </Card>
  );
}
