import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { chatSchema, type ChatMessage } from "./community";
import { listChatMessages, postChatMessage, type ChatResult } from "./community.server";

const visitor = z.object({ clientId: z.string().uuid() });

export const getChatMessages = createServerFn({ method: "GET" })
  .inputValidator((d) => visitor.parse(d))
  .handler(async ({ data }): Promise<ChatMessage[]> => listChatMessages(data.clientId));

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => chatSchema.extend(visitor.shape).parse(d))
  .handler(async ({ data }): Promise<ChatResult> => {
    try {
      const { clientId, ...input } = data;
      return await postChatMessage(clientId, input);
    } catch (err) {
      console.error(err);
      return { ok: false, error: "We could not send your message. Please try again." };
    }
  });
