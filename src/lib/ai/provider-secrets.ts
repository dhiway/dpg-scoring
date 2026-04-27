import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const DEFAULT_AI_PROVIDER_SECRETS_FILE = "config/ai.providers.json";

const AiProviderSecretsSchema = z.object({
  providers: z.object({
    gemini: z
      .object({
        apiKey: z.string().trim().min(1).optional(),
      })
      .default({}),
    openai: z
      .object({
        apiKey: z.string().trim().min(1).optional(),
      })
      .default({}),
  }),
});

export const defaultAiProviderSecrets = AiProviderSecretsSchema.parse({
  providers: {
    gemini: {},
    openai: {},
  },
});

export function loadAiProviderSecretsFromFile(filePath: string) {
  const resolvedFilePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  if (!fs.existsSync(resolvedFilePath)) {
    console.warn(
      `[WARN] AI provider secrets file not found at ${resolvedFilePath}. Using default (no API keys). Create it from config/ai.providers.example.json.`,
    );
    return defaultAiProviderSecrets;
  }

  try {
    const fileContents = fs.readFileSync(resolvedFilePath, "utf8");
    const parsedJson = JSON.parse(fileContents) as unknown;
    return AiProviderSecretsSchema.parse(parsedJson);
  } catch (error) {
    console.error(
      `[ERROR] Failed to load AI provider secrets from ${resolvedFilePath}: ${error instanceof Error ? error.message : error}`,
    );
    return defaultAiProviderSecrets;
  }
}
