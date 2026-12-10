import { describe, expect, it } from "vitest";
import { decideVerdict, isSurfacedMatch, nextMatchStatus, clampScore } from "@/lib/campus";

describe("ownership verification rules", () => {
  it("verifies only when both secret answers are correct", () => {
    expect(decideVerdict([true, true])).toBe("verified");
    expect(decideVerdict([true, false])).toBe("rejected");
    expect(decideVerdict([false, false])).toBe("rejected");
    expect(decideVerdict([true])).toBe("rejected");
  });

  it("locks the match after the third rejected attempt", () => {
    expect(nextMatchStatus("rejected", 1)).toBe("pending");
    expect(nextMatchStatus("rejected", 2)).toBe("pending");
    expect(nextMatchStatus("rejected", 3)).toBe("locked");
    expect(nextMatchStatus("verified", 3)).toBe("verified");
  });
});

describe("match confidence", () => {
  it("keeps scores within 0-100", () => {
    expect(clampScore(140)).toBe(100);
    expect(clampScore(-5)).toBe(0);
    expect(clampScore(93.6)).toBe(94);
  });

  it("hides weak matches", () => {
    expect(isSurfacedMatch(39)).toBe(false);
    expect(isSurfacedMatch(40)).toBe(true);
  });
});
