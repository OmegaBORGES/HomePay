export type IsoDate = string;

type DateParts = { year: number; month: number; day: number };

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(value: IsoDate): DateParts {
  const match = ISO_DATE_PATTERN.exec(value.slice(0, 10));
  if (!match) {
    throw new Error(`Data inválida: ${value}`);
  }
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function formatParts({ year, month, day }: DateParts): IsoDate {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addMonthsToIsoDate(value: IsoDate, months: number): IsoDate {
  const { year, month, day } = parseIsoDate(value);
  const zeroBasedTarget = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(zeroBasedTarget / 12);
  const targetMonth = (zeroBasedTarget % 12) + 1;
  const targetDay = Math.min(day, daysInMonth(targetYear, targetMonth));
  return formatParts({ year: targetYear, month: targetMonth, day: targetDay });
}

export function monthKeyOf(value: IsoDate): string {
  return value.slice(0, 7);
}

export function todayIsoDate(now: Date = new Date()): IsoDate {
  return formatParts({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

export function monthsBetween(from: IsoDate, to: IsoDate): number {
  const start = parseIsoDate(from);
  const end = parseIsoDate(to);
  return (end.year - start.year) * 12 + (end.month - start.month);
}

export function isOnOrBefore(value: IsoDate, limit: IsoDate): boolean {
  return value.slice(0, 10) <= limit.slice(0, 10);
}

export function isBefore(value: IsoDate, limit: IsoDate): boolean {
  return value.slice(0, 10) < limit.slice(0, 10);
}
