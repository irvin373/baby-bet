import { describe, expect, it } from "vitest";
import { mapInsertError } from "@/lib/mapInsertError";

describe("mapInsertError", () => {
  it("maps a unique-violation code to a duplicate-name message", () => {
    expect(mapInsertError({ code: "23505" })).toBe(
      "Ese nombre ya tiene una apuesta en este grupo."
    );
  });

  it("maps any other code to a generic message", () => {
    expect(mapInsertError({ code: "XX000" })).toBe(
      "Algo salió mal, intenta de nuevo."
    );
  });

  it("maps a null error to a generic message", () => {
    expect(mapInsertError(null)).toBe("Algo salió mal, intenta de nuevo.");
  });
});
