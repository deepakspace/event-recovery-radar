import { z } from "zod";

export const CHAT_MAX = 500;
export const CHAT_NAME_MAX = 40;
/** A visitor can post this many chat messages per minute. */
export const CHAT_PER_MINUTE = 8;
export const CHAT_DEFAULT_NAME = "Guest";

export const chatSchema = z.object({
  name: z.string().trim().max(CHAT_NAME_MAX),
  body: z.string().trim().min(1).max(CHAT_MAX),
});
export type ChatInput = z.infer<typeof chatSchema>;

export type ChatMessage = { id: string; name: string; body: string; createdAt: string; mine: boolean };

/** The name shown beside a message; an empty name becomes "Guest". */
export function chatDisplayName(name: string): string {
  return name.trim().slice(0, CHAT_NAME_MAX) || CHAT_DEFAULT_NAME;
}

/** Inline problem for the message box, or null when it can be sent. */
export function chatMessageProblem(body: string): string | null {
  const length = body.trim().length;
  if (length === 0) return "Write a message first.";
  if (length > CHAT_MAX) return `Please keep it under ${CHAT_MAX} characters.`;
  return null;
}

export function canPostChat(sentInLastMinute: number): boolean {
  return sentInLastMinute < CHAT_PER_MINUTE;
}
