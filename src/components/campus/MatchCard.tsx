import { Clock, Lock, Mail, MapPin, MessageSquareText, ShieldCheck, ShieldX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MatchView, NotificationView } from "@/lib/campus";
import { cn } from "@/lib/utils";

import { CategoryIcon, TimeAgo } from "./bits";

const BARS: { key: keyof MatchView["breakdown"]; label: string }[] = [
  { key: "semantic", label: "Description" },
  { key: "visual", label: "Visual" },
  { key: "location", label: "Location" },
  { key: "time", label: "Time" },
];

export function HandoverPanel({ match }: { match: MatchView }) {
  if (!match.handover) return null;
  return (
    <div className="rounded-xl border border-success/30 bg-success/10 p-4">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-success">
        <ShieldCheck className="size-4" aria-hidden /> Ownership verified · Safe handover
      </p>
      <p className="mt-2 font-display text-lg font-semibold">
        Meet at {match.handover.spot}, {match.handover.timeText}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{match.handover.instructions}</p>
      {match.finderName && <p className="mt-1 text-sm text-muted-foreground">Handed in by {match.finderName}.</p>}
    </div>
  );
}

export function SimulatedMessages({ notes }: { notes: NotificationView[] }) {
  const email = notes.find((n) => n.channel === "email");
  const sms = notes.find((n) => n.channel === "sms");
  if (!email && !sms) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {email && (
        <div className="rounded-xl border border-border bg-card p-3 text-sm">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Mail className="size-3.5" aria-hidden /> Simulated email · to {email.recipient}
          </p>
          <p className="mt-2 font-semibold">{email.title}</p>
          <p className="mt-1 whitespace-pre-line text-muted-foreground">{email.body}</p>
        </div>
      )}
      {sms && (
        <div className="rounded-xl border border-border bg-card p-3 text-sm">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MessageSquareText className="size-3.5" aria-hidden /> Simulated SMS · to {sms.recipient}
          </p>
          <p className="mt-2 rounded-2xl rounded-bl-sm bg-secondary px-3 py-2">{sms.body}</p>
        </div>
      )}
    </div>
  );
}

export function MatchCard({ match, notes, onVerify }: { match: MatchView; notes: NotificationView[]; onVerify: () => void }) {
  const verified = match.status === "verified";
  const locked = match.status === "locked";
  const claimedByOther = !verified && match.item.status !== "available";
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
        <div
          className={cn(
            "flex size-20 shrink-0 flex-col items-center justify-center rounded-2xl text-primary-foreground",
            verified ? "bg-success" : "bg-brand-gradient",
          )}
          aria-label={`Match confidence ${match.confidence} percent`}
        >
          <span className="font-display text-2xl font-bold leading-none">{match.confidence}%</span>
          <span className="mt-1 text-[10px] uppercase tracking-wider opacity-90">match</span>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">For your report: {match.lostTitle}</p>
          <h3 className="mt-0.5 flex items-center gap-2 text-lg font-semibold">
            <CategoryIcon category={match.item.category} className="size-4 shrink-0 text-primary" />
            <span className="truncate">{match.item.title}</span>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden /> {match.item.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden /> found <TimeAgo iso={match.item.foundAt} />
            </span>
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed">
        <span className="font-semibold">Matcher Agent: </span>
        {match.reasoning}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {BARS.map((b) => (
          <div key={b.key}>
            <dt className="flex justify-between text-[11px] text-muted-foreground">
              <span>{b.label}</span>
              <span className="font-mono">{match.breakdown[b.key]}</span>
            </dt>
            <dd className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${match.breakdown[b.key]}%` }} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 space-y-3">
        {verified ? (
          <>
            {match.photoUrl && (
              <img src={match.photoUrl} alt={`Finder's photo of ${match.item.title}`} loading="lazy" className="max-h-72 w-full rounded-xl border border-border object-cover" />
            )}
            <HandoverPanel match={match} />
            <SimulatedMessages notes={notes} />
          </>
        ) : locked ? (
          <p className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm">
            <ShieldX className="size-4 shrink-0 text-destructive" aria-hidden />
            Locked after 3 wrong attempts. Please visit the campus security office with your student ID.
          </p>
        ) : claimedByOther ? (
          <Badge variant="secondary">Already returned to its owner</Badge>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted p-3">
            <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
              <Lock className="size-4 shrink-0" aria-hidden />
              Photo and details are sealed until you prove it's yours.
            </p>
            <Button onClick={onVerify}>
              <ShieldCheck /> Verify ownership
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
