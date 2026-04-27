import type { appConfig } from "../../../config/env";
import type { MatchScoreAiProvider } from "./ai.provider";
import { GeminiMatchScoreProvider } from "./gemini.provider";
import { OpenAiMatchScoreProvider } from "./openai.provider";

type AppConfig = typeof appConfig;

export function createMatchScoreProvider(
  config: AppConfig,
): MatchScoreAiProvider {
  if (config.MATCH_SCORE_PROVIDER === "gemini") {
    const apiKey = config.AI_PROVIDER_SECRETS.providers.gemini.apiKey;

    if (!apiKey) {
      console.error(
        "[ERROR] Gemini API key is missing in the AI provider secrets file. Match-score endpoint will not work.",
      );
      throw new Error(
        "Gemini API key is missing in the AI provider secrets file",
      );
    }

    return new GeminiMatchScoreProvider({
      apiKey,
      model: config.MATCH_SCORE_MODEL,
      timeoutMs: config.MATCH_SCORE_TIMEOUT_MS,
    });
  }

  const apiKey = config.AI_PROVIDER_SECRETS.providers.openai.apiKey;

  if (!apiKey) {
    console.error(
      "[ERROR] OpenAI API key is missing in the AI provider secrets file. Match-score endpoint will not work.",
    );
    throw new Error(
      "OpenAI API key is missing in the AI provider secrets file",
    );
  }

  return new OpenAiMatchScoreProvider({
    apiKey,
    model: config.MATCH_SCORE_MODEL,
    timeoutMs: config.MATCH_SCORE_TIMEOUT_MS,
  });
}
