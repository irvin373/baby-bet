export const GUESS_DATE_MIN = "2026-12-01";
export const GUESS_DATE_MAX = "2027-02-28";

export const GUESS_RANGE_MONTHS = [
  { year: 2026, month: 11, label: "Diciembre 2026" },
  { year: 2027, month: 0, label: "Enero 2027" },
  { year: 2027, month: 1, label: "Febrero 2027" },
] as const;

export function isWithinGuessDateRange(dateStr: string): boolean {
  return dateStr >= GUESS_DATE_MIN && dateStr <= GUESS_DATE_MAX;
}
