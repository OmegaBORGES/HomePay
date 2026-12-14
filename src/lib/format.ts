import { parseIsoDate } from "./dates.ts";

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compactCurrencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});
const MONTH_ABBREVIATIONS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function formatCurrency(value: number | null | undefined): string {
  return value === null || value === undefined ? "—" : currencyFormatter.format(value);
}

export function formatCompactCurrency(value: number): string {
  return compactCurrencyFormatter.format(value);
}

export function formatPercent(ratio: number | null, fractionDigits = 1): string {
  if (ratio === null) {
    return "—";
  }
  return `${(ratio * 100).toLocaleString("pt-BR", { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits })}%`;
}

export function formatNumber(value: number | null, fractionDigits = 2): string {
  if (value === null) {
    return "—";
  }
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: fractionDigits });
}

export function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const { year, month, day } = parseIsoDate(value);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return `${MONTH_ABBREVIATIONS[month - 1]}/${String(year).slice(2)}`;
}

export function formatMonths(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [years > 0 ? `${years} ${years === 1 ? "ano" : "anos"}` : "", months > 0 ? `${months} ${months === 1 ? "mês" : "meses"}` : ""];
  return parts.filter(Boolean).join(" e ") || "0 meses";
}
