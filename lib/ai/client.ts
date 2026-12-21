import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const MODEL_FIT = process.env.AI_MODEL_FIT ?? "claude-sonnet-5-5";
export const MODEL_FAST = process.env.AI_MODEL_FAST ?? "claude-haiku-5-5";
export const AI_DAILY_CAP = Number(process.env.AI_DAILY_CAP ?? 200);
export const AI_TIMEOUT_MS = 30_000;
export const PROMPT_VERSION = "v1";

let client: Anthropic | null | undefined;

/** Anthropic client, or null when no key is configured (callers fall back to heuristics). */
export function getClient(): Anthropic | null {
  if (client !== undefined) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  client = apiKey ? new Anthropic({ apiKey, timeout: AI_TIMEOUT_MS, maxRetries: 1 }) : null;
  return client;
}

export function hasAiKey(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

/** Test hook. */
export function _setClient(c: Anthropic | null | undefined) {
  client = c;
}
