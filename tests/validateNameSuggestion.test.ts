import { describe, expect, it } from "vitest";
import { validateNameSuggestion } from "@/lib/validateNameSuggestion";

describe("validateNameSuggestion", () => {
  it("accepts a simple name", () => {
    expect(validateNameSuggestion("Luna")).toEqual({ ok: true, value: "Luna" });
  });

  it("trims whitespace", () => {
    expect(validateNameSuggestion("  Luna  ")).toEqual({
      ok: true,
      value: "Luna",
    });
  });

  it("rejects an empty name", () => {
    expect(validateNameSuggestion("   ")).toEqual({
      ok: false,
      error: "Escribe un nombre.",
    });
  });

  it("rejects a non-string value", () => {
    expect(validateNameSuggestion(undefined)).toEqual({
      ok: false,
      error: "Escribe un nombre.",
    });
  });

  it("rejects a name longer than 40 characters", () => {
    const result = validateNameSuggestion("a".repeat(41));
    expect(result).toEqual({
      ok: false,
      error: "El nombre es demasiado largo.",
    });
  });

  it("accepts a name exactly 40 characters long", () => {
    const result = validateNameSuggestion("a".repeat(40));
    expect(result.ok).toBe(true);
  });
});
