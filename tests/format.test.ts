import { describe, expect, it } from "vitest";
import { formatAvgDate, formatWeightKg, kgToOz } from "@/lib/format";

describe("formatWeightKg", () => {
  it("converts total ounces to kg", () => {
    expect(formatWeightKg(116)).toBe("3.29 kg");
  });

  it("handles a value near a round kg (whole-ounce rounding can shift the last cent)", () => {
    expect(formatWeightKg(kgToOz(3.5))).toBe("3.49 kg");
  });

  it("returns a dash for null", () => {
    expect(formatWeightKg(null)).toBe("—");
  });

  it("returns a dash for undefined", () => {
    expect(formatWeightKg(undefined)).toBe("—");
  });
});

describe("kgToOz", () => {
  it("converts kg to the nearest whole ounce", () => {
    expect(kgToOz(3.5)).toBe(123);
  });

  it("round-trips through formatWeightKg", () => {
    expect(formatWeightKg(kgToOz(2.75))).toBe("2.75 kg");
  });
});

describe("formatAvgDate", () => {
  it("formats an ISO date as day + month in Spanish", () => {
    expect(formatAvgDate("2026-08-21")).toBe("21 ago");
  });

  it("returns a dash for null", () => {
    expect(formatAvgDate(null)).toBe("—");
  });
});
