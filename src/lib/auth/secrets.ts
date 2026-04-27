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

  // if (!fs.existsSync(resolvedFilePath)) {
  //   throw new Error(
  //     `Auth secrets file not found at ${resolvedFilePath}. Create it from config/auth.keys.example.json.`,
  //   );
  // }

  const fileContents = fs.readFileSync(resolvedFilePath, "utf8");
  const parsedJson = JSON.parse(fileContents) as unknown;
  const authSecrets = AuthSecretsFileSchema.parse(parsedJson);

  return new Map(authSecrets.keys.map((entry) => [entry.keyId, entry.secret]));
}

export function getSecret(authKeys: Map<string, string>, keyId: string) {
  return authKeys.get(keyId);
}
