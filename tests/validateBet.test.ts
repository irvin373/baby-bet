import { describe, expect, it } from "vitest";
import { validateBetInput } from "@/lib/validateBet";

const validInput = {
  guestName: "Jamie",
  pick: "boy",
  guessDate: "2026-08-19",
  guessWeightOz: "116",
  guessLengthIn: "20",
};

function daysFromToday(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

describe("validateBetInput", () => {
  it("accepts a fully filled-in bet", () => {
    const result = validateBetInput(validInput);
    expect(result).toEqual({
      ok: true,
      value: {
        guestName: "Jamie",
        pick: "boy",
        guessDate: "2026-08-19",
        guessWeightOz: 116,
        guessLengthIn: 20,
      },
    });
  });

  it("accepts a bet with no length guess", () => {
    const result = validateBetInput({ ...validInput, guessLengthIn: "" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.guessLengthIn).toBeUndefined();
    }
  });

  it("trims the guest name", () => {
    const result = validateBetInput({ ...validInput, guestName: "  Jamie  " });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.guestName).toBe("Jamie");
    }
  });

  it("rejects an empty name", () => {
    const result = validateBetInput({ ...validInput, guestName: "   " });
    expect(result).toEqual({ ok: false, error: "Ingresa un nombre." });
  });

  it("rejects a pick that isn't boy or girl", () => {
    const result = validateBetInput({ ...validInput, pick: "unicorn" });
    expect(result).toEqual({ ok: false, error: "Elige niño o niña." });
  });

  it("rejects a malformed date", () => {
    const result = validateBetInput({ ...validInput, guessDate: "not-a-date" });
    expect(result).toEqual({ ok: false, error: "Ingresa una fecha de llegada válida." });
  });

  it("rejects a missing weight", () => {
    const result = validateBetInput({ ...validInput, guessWeightOz: "" });
    expect(result).toEqual({ ok: false, error: "Ingresa un peso válido." });
  });

  it("rejects a negative length", () => {
    const result = validateBetInput({ ...validInput, guessLengthIn: "-5" });
    expect(result).toEqual({ ok: false, error: "Ingresa una longitud válida." });
  });

  it("rejects a date more than 365 days in the past", () => {
    const result = validateBetInput({ ...validInput, guessDate: daysFromToday(-366) });
    expect(result).toEqual({
      ok: false,
      error: "La fecha debe estar dentro de un año de hoy.",
    });
  });

  it("rejects a date more than 365 days in the future", () => {
    const result = validateBetInput({ ...validInput, guessDate: daysFromToday(366) });
    expect(result).toEqual({
      ok: false,
      error: "La fecha debe estar dentro de un año de hoy.",
    });
  });

  it("rejects a weight below 16 oz", () => {
    const result = validateBetInput({ ...validInput, guessWeightOz: "15" });
    expect(result).toEqual({
      ok: false,
      error: "Ingresa un peso entre 0.45 y 11.34 kg.",
    });
  });

  it("rejects a weight above 400 oz", () => {
    const result = validateBetInput({ ...validInput, guessWeightOz: "401" });
    expect(result).toEqual({
      ok: false,
      error: "Ingresa un peso entre 0.45 y 11.34 kg.",
    });
  });

  it("rounds a fractional weight to the nearest whole ounce", () => {
    const result = validateBetInput({ ...validInput, guessWeightOz: "116.6" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.guessWeightOz).toBe(117);
    }
  });

  it("accepts a date exactly 365 days in the past or future", () => {
    expect(
      validateBetInput({ ...validInput, guessDate: daysFromToday(-365) }).ok
    ).toBe(true);
    expect(
      validateBetInput({ ...validInput, guessDate: daysFromToday(365) }).ok
    ).toBe(true);
  });

  it("accepts weight exactly at the 16/400 oz boundaries", () => {
    expect(validateBetInput({ ...validInput, guessWeightOz: "16" }).ok).toBe(true);
    expect(validateBetInput({ ...validInput, guessWeightOz: "400" }).ok).toBe(true);
  });

  it("accepts a weight that rounds up across a boundary", () => {
    const result = validateBetInput({ ...validInput, guessWeightOz: "15.5" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.guessWeightOz).toBe(16);
    }
  });
});
