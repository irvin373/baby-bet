import { isWithinGuessDateRange } from "@/lib/dateRange";

export type BetInput = {
  guestName: string;
  pick: "boy" | "girl";
  guessDate: string;
  guessLengthIn?: number;
};

export type ValidationResult =
  | { ok: true; value: BetInput }
  | { ok: false; error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateBetInput(input: {
  guestName: unknown;
  pick: unknown;
  guessDate: unknown;
  guessLengthIn?: unknown;
}): ValidationResult {
  const guestName = typeof input.guestName === "string" ? input.guestName.trim() : "";
  if (!guestName) {
    return { ok: false, error: "Ingresa un nombre." };
  }
  if (guestName.length > 100) {
    return { ok: false, error: "El nombre es demasiado largo." };
  }

  if (input.pick !== "boy" && input.pick !== "girl") {
    return { ok: false, error: "Elige niño o niña." };
  }

  if (
    typeof input.guessDate !== "string" ||
    !DATE_RE.test(input.guessDate) ||
    Number.isNaN(new Date(input.guessDate).getTime())
  ) {
    return { ok: false, error: "Ingresa una fecha de llegada válida." };
  }

  if (!isWithinGuessDateRange(input.guessDate)) {
    return {
      ok: false,
      error: "La fecha debe estar entre diciembre 2026 y febrero 2027.",
    };
  }

  let guessLengthIn: number | undefined;
  const lengthProvided =
    input.guessLengthIn !== undefined &&
    input.guessLengthIn !== null &&
    input.guessLengthIn !== "";
  if (lengthProvided) {
    const lengthNum = Number(input.guessLengthIn);
    if (!Number.isFinite(lengthNum) || lengthNum <= 0) {
      return { ok: false, error: "Ingresa una longitud válida." };
    }
    guessLengthIn = lengthNum;
  }

  return {
    ok: true,
    value: {
      guestName,
      pick: input.pick,
      guessDate: input.guessDate,
      guessLengthIn,
    },
  };
}
