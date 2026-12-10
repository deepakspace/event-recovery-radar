import { describe, expect, it } from "vitest";

import { canPostChat, CHAT_MAX, CHAT_PER_MINUTE, chatDisplayName, chatMessageProblem, chatSchema, passcodeMatches } from "@/lib/community";

describe("community chat rules", () => {
  it("shows Guest when no name is given", () => {
    expect(chatDisplayName("   ")).toBe("Guest");
    expect(chatDisplayName(" Deepak ")).toBe("Deepak");
  });
  it("rejects empty and over-long messages", () => {
    expect(chatMessageProblem("  ")).not.toBeNull();
    expect(chatMessageProblem("x".repeat(CHAT_MAX + 1))).not.toBeNull();
    expect(chatMessageProblem("Has anyone seen a blue bottle?")).toBeNull();
    expect(chatSchema.safeParse({ name: "", body: " " }).success).toBe(false);
    expect(chatSchema.safeParse({ name: "", body: "hi" }).success).toBe(true);
  });
  it("limits how fast one visitor can post", () => {
    expect(canPostChat(CHAT_PER_MINUTE - 1)).toBe(true);
    expect(canPostChat(CHAT_PER_MINUTE)).toBe(false);
  });
  it("accepts only the exact moderator passcode, and none when it is unset or too short", () => {
    expect(passcodeMatches("correct-horse-battery", "correct-horse-battery")).toBe(true);
    expect(passcodeMatches("correct-horse-batterx", "correct-horse-battery")).toBe(false);
    expect(passcodeMatches("correct-horse-battery-extra", "correct-horse-battery")).toBe(false);
    expect(passcodeMatches("", undefined)).toBe(false);
    expect(passcodeMatches("short", "short")).toBe(false);
  });
});
