import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { appConfig } from "../config/env";
import { buildLoggerOptions } from "../config/logger";
import { authPlugin } from "../plugins/auth.plugin";
import { docsPlugin } from "../plugins/docs.plugin";
import { redisPlugin } from "../plugins/redis.plugin";
import { registerRoutes } from "./register-routes";

declare module "fastify" {
  interface FastifyInstance {
    appConfig: typeof appConfig;
  }
}

export async function buildApp() {
  const app = Fastify({
    logger: buildLoggerOptions(appConfig),
    requestTimeout: 10_000,
    bodyLimit: 1024 * 1024,
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.decorate("appConfig", appConfig);

  await app.register(docsPlugin);
  await app.register(redisPlugin);
  await app.register(authPlugin);

  await registerRoutes(app);

  app.setErrorHandler((error, request, reply) => {
    request.log.error({ err: error }, "request failed");

    const statusCode =
      typeof error === "object" && error !== null && "statusCode" in error
        ? Number(error.statusCode) || 500
        : 500;
    const message =
      error instanceof Error ? error.message : "Internal Server Error";

    return reply.status(statusCode).send({
      message,
    });
  });

  return app;
}
