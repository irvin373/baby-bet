import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLocalBet, saveLocalBet } from "@/lib/localStorage";

const bet = {
  guestName: "Jamie",
  pick: "boy" as const,
  guessDate: "2026-08-19",
  guessWeightOz: 116,
  guessLengthIn: 20,
};

beforeEach(() => {
  window.localStorage.clear();
});

describe("localStorage bet persistence", () => {
  it("returns null when nothing is saved", () => {
    expect(getLocalBet("4127")).toBeNull();
  });

  it("round-trips a saved bet", () => {
    saveLocalBet("4127", bet);
    expect(getLocalBet("4127")).toEqual(bet);
  });

  it("keeps bets for different pool codes separate", () => {
    saveLocalBet("4127", bet);
    expect(getLocalBet("9999")).toBeNull();
  });

  it("returns null instead of throwing when localStorage.getItem throws", () => {
    const spy = vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      expect(() => getLocalBet("4127")).not.toThrow();
      expect(getLocalBet("4127")).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it("does not throw when localStorage.setItem throws", () => {
    const spy = vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      expect(() => saveLocalBet("4127", bet)).not.toThrow();
    } finally {
      spy.mockRestore();
    }
  });
});
