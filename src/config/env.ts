import { z } from "zod";
import {
  DEFAULT_AI_PROVIDER_SECRETS_FILE,
  loadAiProviderSecretsFromFile,
} from "../lib/ai/provider-secrets";
import {
  DEFAULT_AUTH_SECRETS_FILE,
  loadAuthKeysFromFile,
} from "../lib/auth/secrets";

function parseBooleanish(value: unknown) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (normalized === "true") {
      return true;
    }

    if (normalized === "false") {
      return false;
    }
  }

  return value;
}

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  HOST: z.string().default("0.0.0.0"),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),
  AUTH_SECRETS_FILE: z.string().default(DEFAULT_AUTH_SECRETS_FILE),
  AUTH_MAX_SKEW_SECONDS: z.coerce.number().int().positive().default(30),
  AUTH_NONCE_TTL_SECONDS: z.coerce.number().int().positive().default(60),
  AUTH_OPTIONAL: z.preprocess(parseBooleanish, z.boolean()).default(false),
  AI_PROVIDER_SECRETS_FILE: z
    .string()
    .default(DEFAULT_AI_PROVIDER_SECRETS_FILE),
  MATCH_SCORE_PROVIDER: z.enum(["gemini", "openai"]).default("gemini"),
  MATCH_SCORE_MODEL: z.string().trim().min(1).default("gemini-2.0-flash"),
  MATCH_SCORE_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  MATCH_SCORE_DEFAULT_PROMPT_VERSION: z
    .string()
    .trim()
    .min(1)
    .default("match-compatibility-v1"),
  REDIS_ENABLED: z.preprocess(parseBooleanish, z.boolean()).default(true),
  REDIS_HOST: z.string().trim().min(1).default("localhost"),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_URL: z.string().trim().optional(),
  MATCH_SCORE_CACHE_ENABLED: z
    .preprocess(parseBooleanish, z.boolean())
    .default(true),
  MATCH_SCORE_CACHE_TTL_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(600),
});

const parsedEnv = EnvSchema.parse(process.env);

export const appConfig = {
  ...parsedEnv,
  REDIS_URL:
    parsedEnv.REDIS_URL ??
    `redis://${parsedEnv.REDIS_HOST}:${parsedEnv.REDIS_PORT}`,
  AUTH_KEYS: loadAuthKeysFromFile(parsedEnv.AUTH_SECRETS_FILE),
  AI_PROVIDER_SECRETS: loadAiProviderSecretsFromFile(
    parsedEnv.AI_PROVIDER_SECRETS_FILE,
  ),
};
