import { describe, expect, it } from "vitest";
import { formatAvgDate } from "@/lib/format";

describe("formatAvgDate", () => {
  it("formats an ISO date as day + month in Spanish", () => {
    expect(formatAvgDate("2026-08-21")).toBe("21 ago");
  });

  it("returns a dash for null", () => {
    expect(formatAvgDate(null)).toBe("—");
  });
});
