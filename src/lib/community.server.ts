import { createClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

import { canPostChat, chatDisplayName, type ChatInput, type ChatMessage } from "./community";

export type ChatResult = { ok: true } | { ok: false; error: string };

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** Latest messages, oldest first. Never returns who sent a message, only whether the caller did. */
export async function listChatMessages(clientId: string): Promise<ChatMessage[]> {
  const { data, error } = await publicClient().rpc("read_community_messages", { p_client: clientId });
  if (error) throw new Error(error.message);
  return data
    .map((r) => ({ id: r.id, name: r.author_name, body: r.body, createdAt: r.created_at, mine: r.mine }))
    .reverse();
}

export async function postChatMessage(clientId: string, input: ChatInput): Promise<ChatResult> {
  const since = new Date(Date.now() - 60_000).toISOString();
  const recent = await supabaseAdmin
    .from("community_messages")
    .select("id", { count: "exact", head: true })
    .eq("client_id", clientId)
    .gte("created_at", since);
  if (recent.error) throw recent.error;
  if (!canPostChat(recent.count ?? 0)) {
    return { ok: false, error: "You are sending messages very quickly. Please wait a moment." };
  }
  const { error } = await supabaseAdmin
    .from("community_messages")
    .insert({ client_id: clientId, author_name: chatDisplayName(input.name), body: input.body });
  if (error) throw error;
  return { ok: true };
}
