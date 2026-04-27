import type Redis from "ioredis";
import {
  MatchScoreAiResponseSchema,
  extractJsonObject,
} from "./match-score.response-schema";
import type {
  MatchScoreRequest,
  MatchScoreResponse,
} from "./match-score.schema";
import {
  buildMatchScoreCacheKey,
  createMatchScoreCache,
} from "../../cache/match-score-cache";
import { normalizeMatchScoreInput } from "./match-score.normalizer";
import { buildMatchScorePrompt } from "./prompts";
import { createMatchScoreProvider } from "./providers/provider-factory";
import type { appConfig } from "../../config/env";

type AppConfig = typeof appConfig;

function toBand(score: number): MatchScoreResponse["band"] {
  if (score >= 7) {
    return "high";
  }

  if (score >= 3) {
    return "medium";
  }

  return "low";
}

export function createMatchScoreService(
  config: AppConfig,
  redis: Redis | null,
) {
  const provider = createMatchScoreProvider(config);
  const cache = createMatchScoreCache({
    redis,
    enabled: config.REDIS_ENABLED && config.MATCH_SCORE_CACHE_ENABLED,
    ttlSeconds: config.MATCH_SCORE_CACHE_TTL_SECONDS,
  });

  if (!provider) {
    console.warn(
      `[WARN] Match-score service initialized without a valid AI provider (${config.MATCH_SCORE_PROVIDER}). The /match-score endpoint will return an error.`,
    );
  }

  return {
    async calculate(input: MatchScoreRequest): Promise<MatchScoreResponse> {
      if (!provider) {
        throw new Error(
          `AI provider not configured. Please configure ${config.MATCH_SCORE_PROVIDER} API key in ${config.AI_PROVIDER_SECRETS_FILE}`,
        );
      }

      const normalizedPayload = normalizeMatchScoreInput(input);
      const prompt = buildMatchScorePrompt(
        input.version,
        input.promptVersion ?? config.MATCH_SCORE_DEFAULT_PROMPT_VERSION,
        normalizedPayload,
      );
      const cacheKey = buildMatchScoreCacheKey({
        normalizedPayload,
        version: input.version,
        promptVersion: prompt.promptVersion,
        provider: config.MATCH_SCORE_PROVIDER,
        model: config.MATCH_SCORE_MODEL,
      });
      const cachedResponse = await cache.get(cacheKey);

      if (cachedResponse) {
        return cachedResponse;
      }

      const providerResult = await provider.scoreMatch(prompt);
      const parsedJson = JSON.parse(
        extractJsonObject(providerResult.rawResponse),
      ) as unknown;
      const aiResponse = MatchScoreAiResponseSchema.parse(parsedJson);

      const response = {
        score: Number(aiResponse.score.toFixed(2)),
        band: toBand(aiResponse.score),
        confidence: Number(aiResponse.confidence.toFixed(2)),
        version: input.version,
        promptVersion: prompt.promptVersion,
        provider: providerResult.provider,
        model: providerResult.model,
        reasoning: aiResponse.reasoning,
        signals: aiResponse.signals,
      };

      await cache.set(cacheKey, response);

      return response;
    },
  };
}
