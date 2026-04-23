import fp from "fastify-plugin";
import Redis from "ioredis";

declare module "fastify" {
  interface FastifyInstance {
    redis: Redis | null;
  }
}

async function registerRedisPlugin(app: import("fastify").FastifyInstance) {
  if (!app.appConfig.REDIS_ENABLED) {
    app.decorate("redis", null);
    return;
  }

  const redis = new Redis(app.appConfig.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
  });

  await redis.connect();
  app.decorate("redis", redis);

  app.addHook("onClose", async () => {
    await redis.quit();
  });
}

export const redisPlugin = fp(registerRedisPlugin, {
  name: "redis-plugin",
});
