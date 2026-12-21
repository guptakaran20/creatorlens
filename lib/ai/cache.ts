import "server-only";
import { createHash } from "node:crypto";
import type { ZodType } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { db } from "@/lib/db";
import { AI_DAILY_CAP, PROMPT_VERSION, getClient } from "./client";

export class CapReached extends Error {
  constructor() {
    super("Daily AI call cap reached");
    this.name = "CapReached";
  }
}

export type AiKind = "fit" | "search" | "tag" | "outreach";

export function stableJSON(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJSON).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJSON(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v) ?? "null";
}

export function cacheKey(kind: AiKind, model: string, input: unknown): string {
  return createHash("sha256")
    .update(`${kind}|${model}|${PROMPT_VERSION}|${stableJSON(input)}`)
    .digest("hex");
}

export async function callsToday(orgId: string): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return db.aiCache.count({ where: { orgId, createdAt: { gte: start } } });
}

/**
 * Cached structured call. Returns null when there is no client or the model gave nothing usable
 * (caller then uses heuristics). Throws CapReached when over the daily cap (cache hits are free).
 */
export async function cachedParse<T>(opts: {
  orgId: string;
  kind: AiKind;
  model: string;
  system: string;
  user: string;
  schema: ZodType<T>;
  input: unknown;
  maxTokens?: number;
}): Promise<T | null> {
  const client = getClient();
  if (!client) return null;
  const key = cacheKey(opts.kind, opts.model, opts.input);
  const hit = await db.aiCache.findUnique({ where: { key } });
  if (hit) {
    const parsed = opts.schema.safeParse(JSON.parse(hit.output));
    if (parsed.success) return parsed.data;
  }
  if ((await callsToday(opts.orgId)) >= AI_DAILY_CAP) throw new CapReached();
  try {
    const res = await client.messages.parse({
      model: opts.model,
      max_tokens: opts.maxTokens ?? 1024,
      system: opts.system,
      messages: [{ role: "user", content: opts.user }],
      output_config: { format: zodOutputFormat(opts.schema as never) },
    });
    const out = (res as { parsed_output?: unknown }).parsed_output;
    if (out == null) return null;
    const data = opts.schema.parse(out);
    await db.aiCache.upsert({
      where: { key },
      create: {
        orgId: opts.orgId,
        kind: opts.kind,
        key,
        model: opts.model,
        output: JSON.stringify(data),
        inputTokens: res.usage?.input_tokens ?? 0,
        outputTokens: res.usage?.output_tokens ?? 0,
      },
      update: { output: JSON.stringify(data) },
    });
    return data;
  } catch (e) {
    if (e instanceof CapReached) throw e;
    return null;
  }
}
