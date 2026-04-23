import type { FastifyInstance } from "fastify";

export function registerLifecycleHooks(app: FastifyInstance) {
  const closeServer = async (signal: NodeJS.Signals) => {
    app.log.info({ signal }, "shutting down server");

    try {
      await app.close();
      process.exit(0);
    } catch (error) {
      app.log.error(error, "failed to close server");
      process.exit(1);
    }
  };

  process.once("SIGINT", closeServer);
  process.once("SIGTERM", closeServer);
}
