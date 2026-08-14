import { describe, expect, it } from "vitest";
import { validateBetInput } from "@/lib/validateBet";

const validInput = {
  guestName: "Jamie",
  pick: "boy",
  guessDate: "2026-12-19",
  guessLengthIn: "20",
};

describe("validateBetInput", () => {
  it("accepts a fully filled-in bet", () => {
    const result = validateBetInput(validInput);
    expect(result).toEqual({
      ok: true,
      value: {
        guestName: "Jamie",
        pick: "boy",
        guessDate: "2026-12-19",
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

  it("rejects a negative length", () => {
    const result = validateBetInput({ ...validInput, guessLengthIn: "-5" });
    expect(result).toEqual({ ok: false, error: "Ingresa una longitud válida." });
  });

  it("rejects a date before Dec 1 2026", () => {
    const result = validateBetInput({ ...validInput, guessDate: "2026-11-30" });
    expect(result).toEqual({
      ok: false,
      error: "La fecha debe estar entre diciembre 2026 y febrero 2027.",
    });
  });

  it("rejects a date after Feb 28 2027", () => {
    const result = validateBetInput({ ...validInput, guessDate: "2027-03-01" });
    expect(result).toEqual({
      ok: false,
      error: "La fecha debe estar entre diciembre 2026 y febrero 2027.",
    });
  });

  it("accepts dates exactly at the Dec 1 2026 / Feb 28 2027 boundaries", () => {
    expect(
      validateBetInput({ ...validInput, guessDate: "2026-12-01" }).ok
    ).toBe(true);
    expect(
      validateBetInput({ ...validInput, guessDate: "2027-02-28" }).ok
    ).toBe(true);
  });
});
