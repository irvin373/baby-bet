import { beforeEach, describe, expect, it, vi } from "vitest";
import { hasVotedForName, markVotedForName } from "@/lib/nameVoteStorage";

beforeEach(() => {
  window.localStorage.clear();
});

describe("name vote storage", () => {
  it("returns false when nothing is voted", () => {
    expect(hasVotedForName("4127", "Luna")).toBe(false);
  });

  it("remembers a vote after marking it", () => {
    markVotedForName("4127", "Luna");
    expect(hasVotedForName("4127", "Luna")).toBe(true);
  });

  it("is case-insensitive", () => {
    markVotedForName("4127", "Luna");
    expect(hasVotedForName("4127", "luna")).toBe(true);
    expect(hasVotedForName("4127", "LUNA")).toBe(true);
  });

  it("keeps votes for different pool codes separate", () => {
    markVotedForName("4127", "Luna");
    expect(hasVotedForName("9999", "Luna")).toBe(false);
  });

  it("does not throw when localStorage.setItem throws", () => {
    const spy = vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      expect(() => markVotedForName("4127", "Luna")).not.toThrow();
    } finally {
      spy.mockRestore();
    }
  });

  it("returns false instead of throwing when localStorage.getItem throws", () => {
    const spy = vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      expect(() => hasVotedForName("4127", "Luna")).not.toThrow();
      expect(hasVotedForName("4127", "Luna")).toBe(false);
    } finally {
      spy.mockRestore();
    }
  });
});
