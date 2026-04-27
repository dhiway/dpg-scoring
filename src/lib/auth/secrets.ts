import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const DEFAULT_AUTH_SECRETS_FILE = "config/auth.keys.json";

const AuthSecretsFileSchema = z.object({
  keys: z
    .array(
      z.object({
        keyId: z.string().trim().min(1),
        secret: z.string().trim().min(1),
      }),
    )
    .min(1),
});

export function loadAuthKeysFromFile(filePath: string) {
  const resolvedFilePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  if (!fs.existsSync(resolvedFilePath)) {
    console.warn(
      `[WARN] Auth secrets file not found at ${resolvedFilePath}. Using empty auth keys. Create it from config/auth.keys.example.json.`,
    );
    return new Map<string, string>();
  }

  try {
    const fileContents = fs.readFileSync(resolvedFilePath, "utf8");
    const parsedJson = JSON.parse(fileContents) as unknown;
    const authSecrets = AuthSecretsFileSchema.parse(parsedJson);
    return new Map(
      authSecrets.keys.map((entry) => [entry.keyId, entry.secret]),
    );
  } catch (error) {
    console.error(
      `[ERROR] Failed to load auth secrets from ${resolvedFilePath}: ${error instanceof Error ? error.message : error}`,
    );
    return new Map<string, string>();
  }
}

export function getSecret(authKeys: Map<string, string>, keyId: string) {
  return authKeys.get(keyId);
}
