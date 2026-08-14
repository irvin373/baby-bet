export function formatAvgDate(date: string | null | undefined): string {
  if (!date) return "—";
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString("es-ES", { month: "short", day: "numeric" });
}
