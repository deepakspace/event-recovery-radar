import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  AgentFailure,
  campusStats,
  resetVisitor,
  gradeVerification,
  listAgentLogs,
  listFoundItems,
  markReturned,
  myCases,
  reportFound,
  reportLost,
  startVerification,
} from "./agents.server";
import { QUESTION_COUNT, contactProblem } from "./campus";
import { proofFramesSchema } from "./ownership-proof";

const clientId = z.string().uuid();
const image = z
  .string()
  .max(4_000_000)
  .regex(/^data:image\/(jpeg|png|webp);base64,/);
const short = z.string().trim().max(120);
const when = z.string().datetime();
const contact = short.refine(
  (v) => contactProblem(v) === null,
  "Enter an email address or phone number",
);

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

async function run<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    if (err instanceof AgentFailure) return { ok: false, error: err.message };
    console.error(err);
    return { ok: false, error: "Something went wrong on our side. Please try again." };
  }
}

export const getFoundItems = createServerFn({ method: "GET" }).handler(() => listFoundItems());
export const getAgentLogs = createServerFn({ method: "GET" }).handler(() => listAgentLogs());

export const getMyCases = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ clientId }).parse(d))
  .handler(({ data }) => myCases(data.clientId));

export const submitFound = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        clientId,
        image,
        note: z.string().trim().max(600),
        location: short.min(2),
        foundAt: when,
        finderName: short,
        finderContact: contact,
      })
      .parse(d),
  )
  .handler(({ data }) => run(() => reportFound(data)));

export const submitLost = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        clientId,
        image: image.nullable(),
        description: z.string().trim().max(800),
        location: short.min(2),
        lostAt: when,
        ownerName: short,
        ownerContact: contact,
      })
      .refine((v) => v.image !== null || v.description.length >= 5, "Add a photo or a description")
      .parse(d),
  )
  .handler(({ data }) => run(() => reportLost(data)));

export const beginVerification = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ clientId, matchId: z.string().uuid() }).parse(d))
  .handler(({ data }) => run(() => startVerification(data.matchId, data.clientId)));

export const answerVerification = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        clientId,
        matchId: z.string().uuid(),
        answers: z.array(z.string().trim().min(1).max(200)).length(QUESTION_COUNT),
        proof: proofFramesSchema.default([]),
        localTime: z.string().max(80),
      })
      .parse(d),
  )
  .handler(({ data }) => run(() => gradeVerification(data)));

export const confirmReturned = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ clientId, matchId: z.string().uuid() }).parse(d))
  .handler(({ data }) => run(() => markReturned(data.matchId, data.clientId)));

export const getStats = createServerFn({ method: "GET" }).handler(() => campusStats());

export const resetMyDemo = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ clientId }).parse(d))
  .handler(({ data }) => run(() => resetVisitor(data.clientId)));
