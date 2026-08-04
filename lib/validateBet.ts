export type BetInput = {
  guestName: string;
  pick: "boy" | "girl";
  guessDate: string;
  guessWeightOz: number;
  guessLengthIn?: number;
};

export type ValidationResult =
  | { ok: true; value: BetInput }
  | { ok: false; error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_DATE_SPAN_DAYS = 365;
const MIN_WEIGHT_OZ = 16;
const MAX_WEIGHT_OZ = 400;

export function validateBetInput(input: {
  guestName: unknown;
  pick: unknown;
  guessDate: unknown;
  guessWeightOz?: unknown;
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

  const today = new Date();
  const todayUTC = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );
  const guessDateMs = new Date(input.guessDate).getTime();
  const diffDays = Math.abs(guessDateMs - todayUTC) / MS_PER_DAY;
  if (diffDays > MAX_DATE_SPAN_DAYS) {
    return { ok: false, error: "La fecha debe estar dentro de un año de hoy." };
  }

  const weightProvided =
    input.guessWeightOz !== undefined &&
    input.guessWeightOz !== null &&
    input.guessWeightOz !== "";
  const weightNum = weightProvided ? Number(input.guessWeightOz) : NaN;
  if (!weightProvided || !Number.isFinite(weightNum) || weightNum <= 0) {
    return { ok: false, error: "Ingresa un peso válido." };
  }
  const roundedWeightOz = Math.round(weightNum);
  if (roundedWeightOz < MIN_WEIGHT_OZ || roundedWeightOz > MAX_WEIGHT_OZ) {
    return { ok: false, error: "Ingresa un peso entre 0.45 y 11.34 kg." };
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
      guessWeightOz: roundedWeightOz,
      guessLengthIn,
    },
  };
}
