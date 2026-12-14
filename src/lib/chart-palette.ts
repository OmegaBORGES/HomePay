export const CATEGORICAL_SERIES = [
  "#257de0",
  "#f47230",
  "#00b894",
  "#f2a600",
  "#ee7fac",
  "#008a17",
  "#6a4ce2",
  "#ec4647",
] as const;

export const CHART_INK = {
  primary: "#191919",
  secondary: "#666666",
  gridline: "#e7e7e7",
  baseline: "#c2c2c2",
  surface: "#ffffff",
} as const;

export const SEQUENTIAL_BLUE = {
  light: "#84b9f3",
  medium: "#257de0",
  dark: "#1757ac",
} as const;

export function seriesColorAt(index: number): string {
  return CATEGORICAL_SERIES[index % CATEGORICAL_SERIES.length];
}
