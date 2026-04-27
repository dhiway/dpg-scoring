import type { appConfig } from "../../../config/env";
import type { MatchScoreAiProvider } from "./ai.provider";
import { GeminiMatchScoreProvider } from "./gemini.provider";
import { OpenAiMatchScoreProvider } from "./openai.provider";

type AppConfig = typeof appConfig;

export function createMatchScoreProvider(
  config: AppConfig,
): MatchScoreAiProvider | null {
  if (config.MATCH_SCORE_PROVIDER === "gemini") {
    const apiKey = config.AI_PROVIDER_SECRETS.providers.gemini.apiKey;

    if (!apiKey) {
      console.warn(
        "[WARN] Gemini API key is missing. Match-score endpoint will not work without valid API key.",
      );
      return null;
    }

    return new GeminiMatchScoreProvider({
      apiKey,
      model: config.MATCH_SCORE_MODEL,
      timeoutMs: config.MATCH_SCORE_TIMEOUT_MS,
    });
  }

  const apiKey = config.AI_PROVIDER_SECRETS.providers.openai.apiKey;

  if (!apiKey) {
    console.warn(
      "[WARN] OpenAI API key is missing. Match-score endpoint will not work without valid API key.",
    );
    return null;
  }

  return new OpenAiMatchScoreProvider({
    apiKey,
    model: config.MATCH_SCORE_MODEL,
    timeoutMs: config.MATCH_SCORE_TIMEOUT_MS,
  });
}
