export type ValidationResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

const MAX_NAME_LENGTH = 40;

export function validateNameSuggestion(input: unknown): ValidationResult {
  const name = typeof input === "string" ? input.trim() : "";
  if (!name) {
    return { ok: false, error: "Escribe un nombre." };
  }
  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, error: "El nombre es demasiado largo." };
  }
  return { ok: true, value: name };
}
