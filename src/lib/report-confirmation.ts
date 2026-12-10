import { z } from "zod";

export type ConfirmationStatus = "sent" | "pending" | "suppressed" | "limited" | "no_email" | "failed" | "disabled";

export function reportEmail(contact: string): string | null {
  const result = z.string().trim().max(120).email().safeParse(contact);
  return result.success ? result.data.toLowerCase() : null;
}

// Counts include the report just saved; bound both recipient and visitor volume.
export function confirmationAllowed(recipientReports: number, visitorReports: number): boolean {
  return recipientReports <= 3 && visitorReports <= 5;
}

export function confirmationMessage(status: ConfirmationStatus): string {
  const messages: Record<ConfirmationStatus, string> = {
    sent: "Your report is registered. A confirmation email was submitted for delivery.",
    pending: "Your report is registered. Confirmation email could not send yet because the sender domain is awaiting verification.",
    suppressed: "Your report is registered. Confirmation email was not sent because this address is opted out or unavailable.",
    limited: "Your report is registered. Email confirmation is temporarily limited; please do not resubmit the report.",
    no_email: "Your report is registered. No confirmation email was sent because no valid email address was provided.",
    failed: "Your report is registered, but the confirmation email could not be sent. Please do not resubmit the report.",
    disabled: "Your report is registered. Confirmation email is currently disabled.",
  };
  return messages[status];
}