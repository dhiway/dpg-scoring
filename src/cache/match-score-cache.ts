import crypto from "node:crypto";
import type Redis from "ioredis";
import type { MatchScoreResponse } from "../modules/match-score/match-score.schema";
import type { MatchScorePromptPayload } from "../modules/match-score/match-score.types";

interface MatchScoreCacheOptions {
  redis: Redis | null;
  enabled: boolean;
  ttlSeconds: number;
}

function stableSerialize(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((entry) => stableSerialize(entry)).join(",")}]`;
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(
        ([key, entryValue]) =>
          `${JSON.stringify(key)}:${stableSerialize(entryValue)}`,
      );

    return `{${entries.join(",")}}`;
  }

  return JSON.stringify(value);
}

export function buildMatchScoreCacheKey(input: {
  normalizedPayload: MatchScorePromptPayload;
  version: string;
  promptVersion: string;
  provider: string;
  model: string;
}) {
  const digest = crypto
    .createHash("sha256")
    .update(stableSerialize(input))
    .digest("hex");

  return `match-score:${input.version}:${input.promptVersion}:${input.provider}:${input.model}:${digest}`;
}

export function createMatchScoreCache(options: MatchScoreCacheOptions) {
  return {
    async get(key: string): Promise<MatchScoreResponse | null> {
      if (!options.enabled || !options.redis) {
        return null;
      }

      try {
        const cached = await options.redis.get(key);
        return cached ? (JSON.parse(cached) as MatchScoreResponse) : null;
      } catch {
        return null;
      }
    },

    async set(key: string, value: MatchScoreResponse) {
      if (!options.enabled || !options.redis) {
        return;
      }

      try {
        await options.redis.set(
          key,
          JSON.stringify(value),
          "EX",
          options.ttlSeconds,
        );
      } catch {
        return;
      }
    },
  };
}
