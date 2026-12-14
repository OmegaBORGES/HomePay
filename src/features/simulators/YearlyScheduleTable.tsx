import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button.tsx";
import { groupScheduleByYear, type ScheduleEntry } from "@/domain/financing.ts";
import { formatCurrency } from "@/lib/format.ts";

type YearlyScheduleTableProps = {
  entries: ScheduleEntry[];
  initiallyVisibleYears?: number;
};

export function YearlyScheduleTable({ entries, initiallyVisibleYears = 5 }: YearlyScheduleTableProps) {
  const [showAll, setShowAll] = useState(false);
  const years = useMemo(() => groupScheduleByYear(entries), [entries]);
  const visibleYears = showAll ? years : years.slice(0, initiallyVisibleYears);
  const hasExtras = years.some((year) => year.extraAmortization > 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="py-2 pr-3 text-left font-medium">Ano</th>
              <th className="px-3 py-2 font-medium">Parcelas</th>
              <th className="px-3 py-2 font-medium">Total pago</th>
              <th className="px-3 py-2 font-medium">Juros</th>
              <th className="px-3 py-2 font-medium">Amortização</th>
              {hasExtras ? <th className="px-3 py-2 font-medium">Amortização extra</th> : null}
              <th className="px-3 py-2 font-medium">Seguros e taxas</th>
              <th className="py-2 pl-3 font-medium">Saldo no fim do ano</th>
            </tr>
          </thead>
          <tbody className="tabular divide-y divide-stone-100">
            {visibleYears.map((year) => (
              <tr key={year.year}>
                <td className="py-2 pr-3 text-left font-medium text-stone-900">{year.year}</td>
                <td className="px-3 py-2">{year.paymentsCount}</td>
                <td className="px-3 py-2">{formatCurrency(year.totalPaid)}</td>
                <td className="px-3 py-2">{formatCurrency(year.interest)}</td>
                <td className="px-3 py-2">{formatCurrency(year.amortization)}</td>
                {hasExtras ? <td className="px-3 py-2">{formatCurrency(year.extraAmortization)}</td> : null}
                <td className="px-3 py-2">{formatCurrency(year.charges)}</td>
                <td className="py-2 pl-3">{formatCurrency(year.closingBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {years.length > initiallyVisibleYears ? (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setShowAll((current) => !current)}>
          {showAll ? "Mostrar menos" : `Mostrar todos os ${years.length} anos`}
        </Button>
      ) : null}
    </div>
  );
}
