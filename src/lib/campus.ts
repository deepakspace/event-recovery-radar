// Shared, client-safe constants, types and rules for FindLink.

export const LOCATIONS = [
  "Library",
  "Canteen",
  "Block A",
  "Block B",
  "Computer Lab",
  "Auditorium",
  "Sports Complex",
  "Hostel",
  "Parking Lot",
  "Student Activity Center",
] as const;

export const HANDOVER_SPOTS = [
  "Student Activity Center Desk",
  "Library Help Desk",
  "Security Office (Main Gate)",
  "Admin Block Reception",
] as const;

/** Matches below this confidence are not shown to the person who lost the item. */
export const MATCH_THRESHOLD = 40;
/** A claimant gets this many tries at the secret questions before the match locks. */
export const MAX_VERIFY_ATTEMPTS = 3;
export const QUESTION_COUNT = 2;

export type AgentName = "Vision Agent" | "Matcher Agent" | "Verifier Agent" | "Coordinator Agent";
export type LogStatus = "running" | "success" | "warn" | "error";

export type Verdict = "verified" | "rejected";

/** Ownership is verified only when every secret question is answered correctly. */
export function decideVerdict(correct: boolean[]): Verdict {
  return correct.length === QUESTION_COUNT && correct.every(Boolean) ? "verified" : "rejected";
}

/** Status of a match after a graded attempt. */
export function nextMatchStatus(verdict: Verdict, attemptsUsed: number): "verified" | "pending" | "locked" {
  if (verdict === "verified") return "verified";
  return attemptsUsed >= MAX_VERIFY_ATTEMPTS ? "locked" : "pending";
}

/** Only a verified owner can confirm collection, and only while the handover is still pending. */
export function canMarkReturned(matchStatus: string, itemStatus: string): boolean {
  return matchStatus === "verified" && itemStatus === "claimed";
}

export function itemStatusLabel(status: string): string {
  if (status === "available") return "Waiting for owner";
  return status === "returned" ? "Returned" : "Owner verified · handover pending";
}

/** A report contact is optional, but when given it must be an email address or a phone number. */
export function contactProblem(contact: string): string | null {
  const c = contact.trim();
  if (!c) return null;
  if (c.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) ? null : "That email address looks incomplete.";
  const digits = c.replace(/\D/g, "");
  return /^\+?[\d\s()-]+$/.test(c) && digits.length >= 7 && digits.length <= 15 ? null : "Enter an email address or a phone number with 7 to 15 digits.";
}

export function clampScore(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function isSurfacedMatch(confidence: number): boolean {
  return confidence >= MATCH_THRESHOLD;
}

export interface PublicFoundItem {
  id: string;
  title: string;
  category: string;
  brand: string | null;
  primaryColor: string | null;
  publicDescription: string;
  location: string;
  foundAt: string;
  status: string;
}

export interface AgentLog {
  id: number;
  agent: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface MatchBreakdown {
  semantic: number;
  visual: number;
  location: number;
  time: number;
}

export interface Handover {
  spot: string;
  timeText: string;
  instructions: string;
}

export interface MatchView {
  matchId: string;
  confidence: number;
  reasoning: string;
  breakdown: MatchBreakdown;
  status: string;
  attemptsLeft: number;
  lostTitle: string;
  item: PublicFoundItem;
  handover: Handover | null;
  photoUrl: string | null;
  finderName: string | null;
}

export interface NotificationView {
  id: string;
  matchId: string | null;
  channel: string;
  recipient: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface CampusStats {
  waiting: number;
  returned: number;
  matches: number;
  blocked: number;
}
