import { describe, expect, it } from "vitest";
import { isWithinGuessDateRange } from "@/lib/dateRange";

describe("isWithinGuessDateRange", () => {
  it("accepts the range boundaries", () => {
    expect(isWithinGuessDateRange("2026-12-01")).toBe(true);
    expect(isWithinGuessDateRange("2027-02-28")).toBe(true);
  });

  it("accepts a date in the middle of the range", () => {
    expect(isWithinGuessDateRange("2027-01-15")).toBe(true);
  });

  it("rejects a date before the range", () => {
    expect(isWithinGuessDateRange("2026-11-30")).toBe(false);
  });

  it("rejects a date after the range", () => {
    expect(isWithinGuessDateRange("2027-03-01")).toBe(false);
  });
});
