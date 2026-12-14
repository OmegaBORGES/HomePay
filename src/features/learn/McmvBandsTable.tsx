import { MCMV_BANDS, MCMV_REFERENCE, type McmvBandId } from "@/domain/mcmv.ts";
import { formatCurrency } from "@/lib/format.ts";

type McmvBandsTableProps = {
  highlightBand?: McmvBandId | null;
};

function formatRate([minRate, maxRate]: readonly [number, number]): string {
  return `${minRate.toLocaleString("pt-BR")}% a ${maxRate.toLocaleString("pt-BR")}% a.a.`;
}

export function McmvBandsTable({ highlightBand }: McmvBandsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full text-left text-sm">
        <caption className="px-4 pt-3 text-left text-xs text-stone-500">
          Referência: {MCMV_REFERENCE.legalBasis}, vigente desde {MCMV_REFERENCE.referenceLabel}. Confirme na Caixa antes de decidir.
        </caption>
        <thead className="text-xs uppercase tracking-wide text-stone-500">
          <tr>
            <th className="px-4 py-3 font-medium">Faixa</th>
            <th className="px-4 py-3 font-medium">Renda familiar bruta</th>
            <th className="px-4 py-3 font-medium">Juros</th>
            <th className="px-4 py-3 font-medium">Imóvel até</th>
            <th className="px-4 py-3 font-medium">Subsídio</th>
          </tr>
        </thead>
        <tbody className="tabular divide-y divide-stone-100">
          {MCMV_BANDS.map((band) => (
            <tr key={band.id} className={band.id === highlightBand ? "bg-brand-50" : undefined}>
              <td className="px-4 py-3 font-medium text-stone-900">{band.label}</td>
              <td className="px-4 py-3">
                {band.minMonthlyIncome === 0 ? "até " : `${formatCurrency(band.minMonthlyIncome)} a `}
                {formatCurrency(band.maxMonthlyIncome)}
              </td>
              <td className="px-4 py-3">{formatRate(band.interestRangePercent)}</td>
              <td className="px-4 py-3">{formatCurrency(band.maxPropertyValue)}</td>
              <td className="px-4 py-3">{band.maxSubsidy ? `até ${formatCurrency(band.maxSubsidy)}` : "não há"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
