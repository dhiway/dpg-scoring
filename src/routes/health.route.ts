import type { FastifyInstance } from "fastify";

export async function registerHealthRoute(app: FastifyInstance) {
  app.get(
    "/health",
    {
      schema: {
        tags: ["system"],
        summary: "Get liveness health",
        description:
          "Returns process liveness information for monitoring and probes.",
      },
    },
    async () => ({
      status: "ok",
      uptime: process.uptime(),
    }),
  );
}
