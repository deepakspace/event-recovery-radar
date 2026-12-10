import { CircleCheck, Clock3, Mail, CircleAlert } from "lucide-react";

import { EMAIL_SETUP, emailSetupState, type EmailSetupState } from "@/lib/email-setup";

const STATES = {
  not_configured: { label: "Not configured", icon: Mail, tone: "text-feed-muted", detail: "No sender domain. Real confirmation emails are not enabled." },
  pending: { label: "Pending", icon: Clock3, tone: "text-agent-matcher", detail: "Sender verification is pending. Real emails cannot send yet." },
  active: { label: "Active", icon: CircleCheck, tone: "text-agent-coordinator", detail: "Sender domain is verified. Report-confirmation emails are connected." },
  needs_attention: { label: "Needs attention", icon: CircleAlert, tone: "text-agent-verifier", detail: "Sender setup needs attention before real emails can send." },
} satisfies Record<EmailSetupState, { label: string; icon: typeof Mail; tone: string; detail: string }>;

export function EmailSetupStatus() {
  const status = STATES[emailSetupState(EMAIL_SETUP.state, EMAIL_SETUP.domain)];
  return (
    <section aria-label="Sender email setup" className="border-b border-feed-border px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <h3 className="flex items-center gap-2 font-semibold"><Mail className="size-3.5" aria-hidden /> Sender email</h3>
        <span className={`flex items-center gap-1.5 ${status.tone}`}><status.icon className="size-3.5" aria-hidden />{status.label}</span>
      </div>
      {EMAIL_SETUP.domain && <p className="mt-1 break-all text-xs text-feed-foreground">{EMAIL_SETUP.domain}</p>}
      <p className="mt-1.5 text-xs leading-relaxed text-feed-muted">{status.detail}</p>
      <p className="mt-1.5 text-[10px] leading-relaxed text-feed-muted">
        Setup snapshot · <time dateTime={EMAIL_SETUP.checkedAt}>{EMAIL_SETUP.checkedAt.replace("T", " ").replace("Z", " UTC")}</time>
        <span className="block">Current verification: Lovable → More → Emails</span>
      </p>
    </section>
  );
}