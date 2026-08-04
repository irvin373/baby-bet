const OZ_PER_KG = 35.27396194958041;

export function kgToOz(kg: number): number {
  return Math.round(kg * OZ_PER_KG);
}

export function formatWeightKg(oz: number | null | undefined): string {
  if (oz == null) return "—";
  const kg = oz / OZ_PER_KG;
  return `${kg.toFixed(2)} kg`;
}

export function formatAvgDate(date: string | null | undefined): string {
  if (!date) return "—";
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString("es-ES", { month: "short", day: "numeric" });
}
