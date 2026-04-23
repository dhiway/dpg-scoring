import type { FastifyServerOptions } from "fastify";
import type { appConfig } from "./env";

type AppConfig = typeof appConfig;

export function buildLoggerOptions(
  config: AppConfig,
): FastifyServerOptions["logger"] {
  const isDevelopment = config.NODE_ENV === "development";

  return {
    level: config.LOG_LEVEL,
    transport: isDevelopment
      ? {
          target: "pino-pretty",
          options: {
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        }
      : undefined,
  };
}
