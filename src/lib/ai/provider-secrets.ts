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

export function loadAiProviderSecretsFromFile(filePath: string) {
  const resolvedFilePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  // if (!fs.existsSync(resolvedFilePath)) {
  //   throw new Error(
  //     `AI provider secrets file not found at ${resolvedFilePath}. Create it from config/ai.providers.example.json.`,
  //   );
  // }

  const fileContents = fs.readFileSync(resolvedFilePath, "utf8");
  const parsedJson = JSON.parse(fileContents) as unknown;

  return AiProviderSecretsSchema.parse(parsedJson);
}
