export function mapInsertError(error: { code?: string } | null): string {
  if (error?.code === "23505") {
    return "Ese nombre ya tiene una apuesta en este grupo.";
  }
  return "Algo salió mal, intenta de nuevo.";
}
