import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, Lock, MapPin, Search } from "lucide-react";
import { useState } from "react";

import { AgentFeed } from "@/components/campus/AgentFeed";
import { CategoryIcon, TimeAgo } from "@/components/campus/bits";
import { MatchCard } from "@/components/campus/MatchCard";
import { NotificationsBell } from "@/components/campus/NotificationsBell";
import { FoundForm, LostForm } from "@/components/campus/ReportForms";
import { VerifyDialog } from "@/components/campus/VerifyDialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClientId } from "@/hooks/use-client-id";
import { agentLogsQuery, foundItemsQuery, myCasesQuery } from "@/lib/campus.queries";

const TITLE = "CampusTrace AI — Lost & Found Detective";
const DESCRIPTION =
  "Report a lost or found item on campus. Four AI agents match it, verify the real owner with secret questions and arrange a safe handover.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(foundItemsQuery),
      context.queryClient.ensureQueryData(agentLogsQuery),
    ]);
  },
  component: Index,
  errorComponent: () => (
    <div className="flex min-h-screen items-center justify-center p-6 text-center text-sm text-muted-foreground">
      CampusTrace could not load right now. Please refresh the page.
    </div>
  ),
  notFoundComponent: () => <div className="p-6 text-center text-sm text-muted-foreground">Page not found.</div>,
});

function Index() {
  const clientId = useClientId();
  const { data: items } = useSuspenseQuery(foundItemsQuery);
  const cases = useQuery({ ...myCasesQuery(clientId ?? ""), enabled: clientId !== null });
  const [verifyId, setVerifyId] = useState<string | null>(null);

  const matches = cases.data?.matches ?? [];
  const notes = cases.data?.notifications ?? [];
  const verifying = matches.find((m) => m.matchId === verifyId);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground">
              <Search className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold leading-tight">CampusTrace AI</p>
              <p className="truncate text-xs text-muted-foreground">The Lost &amp; Found Detective · 4 AI agents</p>
            </div>
          </div>
          <NotificationsBell notes={notes} loaded={cases.isSuccess} />
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-8">
          <section>
            <h1 className="text-3xl font-bold sm:text-4xl">Lost it? Found it? Let the agents connect the dots.</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Upload a photo or describe the item. Our agents read it, match it against every report, quiz the claimant with secret questions and set up a safe handover.
            </p>
          </section>

          <Tabs defaultValue="lost">
            <TabsList className="grid h-12 w-full grid-cols-2">
              <TabsTrigger value="lost" className="h-10 text-sm font-semibold">
                I Lost Something
              </TabsTrigger>
              <TabsTrigger value="found" className="h-10 text-sm font-semibold">
                I Found Something
              </TabsTrigger>
            </TabsList>
            <TabsContent value="lost" className="mt-4 space-y-6">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
                <LostForm clientId={clientId} />
              </div>
              {matches.length > 0 && (
                <section aria-labelledby="matches-heading" className="space-y-4">
                  <h2 id="matches-heading" className="text-xl font-semibold">
                    Your matches
                  </h2>
                  {matches.map((m) => (
                    <MatchCard key={m.matchId} match={m} notes={notes.filter((n) => n.matchId === m.matchId)} onVerify={() => setVerifyId(m.matchId)} />
                  ))}
                </section>
              )}
            </TabsContent>
            <TabsContent value="found" className="mt-4">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
                <FoundForm clientId={clientId} />
              </div>
            </TabsContent>
          </Tabs>

          <section aria-labelledby="found-heading">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="found-heading" className="text-xl font-semibold">
                Recently found on campus
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5" aria-hidden /> Photos and identifying details stay sealed
              </p>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((it) => (
                <li key={it.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <CategoryIcon category={it.category} className="size-5" />
                    </span>
                    <Badge variant={it.status === "available" ? "outline" : "secondary"}>
                      {it.status === "available" ? "Waiting for owner" : "Returned"}
                    </Badge>
                  </div>
                  <h3 className="mt-3 truncate font-semibold">{it.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{it.publicDescription}</p>
                  <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden /> {it.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" aria-hidden /> <TimeAgo iso={it.foundAt} />
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="lg:sticky lg:top-[5.25rem] lg:self-start">
          <AgentFeed />
        </div>
      </main>

      {verifying && clientId && <VerifyDialog key={verifying.matchId} match={verifying} clientId={clientId} onClose={() => setVerifyId(null)} />}
    </div>
  );
}
