import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Send, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/campus/BrandLogo";
import { CursorLight } from "@/components/campus/CursorLight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useClientId } from "@/hooks/use-client-id";
import { useVisitorProfile } from "@/hooks/use-visitor-profile";
import { CHAT_MAX, CHAT_NAME_MAX, chatMessageProblem } from "@/lib/community";
import { getChatMessages, sendChatMessage } from "@/lib/community.functions";

const TITLE = "Community chat — FindLink";
const DESCRIPTION = "An open chat for everyone using FindLink: ask if anyone has seen your item, share where you found something, and help each other.";

export const Route = createFileRoute("/community")({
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
  component: Community,
});

function timeLabel(iso: string) {
  return new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function Community() {
  const clientId = useClientId();
  const { profile, ready } = useVisitorProfile();
  const load = useServerFn(getChatMessages);
  const send = useServerFn(sendChatMessage);
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ready) setName((n) => n || profile.name.slice(0, CHAT_NAME_MAX));
  }, [ready, profile]);

  const messages = useQuery({
    queryKey: ["community", clientId],
    queryFn: () => load({ data: { clientId: clientId! } }),
    enabled: !!clientId,
    refetchInterval: 3000,
  });
  const list = messages.data ?? [];
  const lastId = list.at(-1)?.id;

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lastId]);

  const mutation = useMutation({
    mutationFn: (id: string) => send({ data: { clientId: id, name, body } }),
    onSuccess: async (result) => {
      if (!result.ok) return void toast.error(result.error);
      setBody("");
      await queryClient.invalidateQueries({ queryKey: ["community"] });
    },
    onError: () => toast.error("We could not send your message. Please try again."),
  });

  const problem = chatMessageProblem(body);
  const tooLong = body.trim().length > CHAT_MAX;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (problem || !clientId || mutation.isPending) return;
    mutation.mutate(clientId);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className="min-h-screen">
      <CursorLight />
      <header className="border-b border-border bg-card/60">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:flex sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo />
            <span className="truncate font-display text-lg font-bold">FindLink</span>
          </div>
          <Button asChild variant="outline" size="icon" className="size-11 shrink-0">
            <Link to="/" aria-label="Back to lost and found" title="Back to lost and found">
              <ArrowLeft />
            </Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <p className="text-xs font-semibold text-primary-glow">COMMUNITY</p>
        <h1 className="mt-2 text-3xl font-bold">Community chat</h1>
        <p className="mt-2 text-sm text-muted-foreground">One open chat for everyone. Ask if anyone has seen your item, or tell people where you found something.</p>

        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-primary/30 bg-primary/10 p-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-primary-glow" aria-hidden />
          <p className="min-w-0 text-sm text-muted-foreground">Everyone can read this chat. Do not post phone numbers, or the hidden details that prove an item is yours.</p>
        </div>

        <section aria-label="Messages" className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
          <div ref={listRef} role="log" aria-live="polite" className="h-[50vh] min-h-64 space-y-3 overflow-y-auto p-3 sm:p-4">
            {!clientId || messages.isPending ? (
              <p className="py-10 text-center text-sm text-muted-foreground">Loading messages…</p>
            ) : messages.isError ? (
              <p className="py-10 text-center text-sm text-destructive">Messages could not be loaded. Retrying…</p>
            ) : list.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No messages yet. Say hello and start the conversation.</p>
            ) : (
              list.map((m) => (
                <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] min-w-0 rounded-2xl px-3 py-2 ${m.mine ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                    <p className={`text-xs font-semibold ${m.mine ? "opacity-80" : "text-primary-glow"}`}>{m.mine ? "You" : m.name}</p>
                    <p className="mt-0.5 text-sm break-words whitespace-pre-wrap">{m.body}</p>
                    <p className={`mt-1 text-[11px] ${m.mine ? "opacity-70" : "text-muted-foreground"}`}>{timeLabel(m.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={submit} className="space-y-3 border-t border-border p-3 sm:p-4">
            <div className="space-y-1.5">
              <Label htmlFor="chat-name">Your name (optional)</Label>
              <Input id="chat-name" value={name} maxLength={CHAT_NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Guest" autoComplete="nickname" className="h-11" />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="chat-body">Message</Label>
                <Textarea id="chat-body" value={body} rows={2} onChange={(e) => setBody(e.target.value)} onKeyDown={onKeyDown} placeholder="Write a message to everyone" aria-invalid={tooLong} aria-describedby="chat-count" />
              </div>
              <Button type="submit" size="icon" className="size-11 shrink-0" disabled={!!problem || !clientId || mutation.isPending} aria-label="Send message">
                <Send />
              </Button>
            </div>
            <p id="chat-count" className={`text-xs ${tooLong ? "text-destructive" : "text-muted-foreground"}`}>
              {tooLong ? `Please keep it under ${CHAT_MAX} characters.` : `${body.trim().length}/${CHAT_MAX}`}
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
