import type { FastifyInstance } from "fastify";

export async function registerReadinessRoute(app: FastifyInstance) {
  app.get(
    "/ready",
    {
      schema: {
        tags: ["system"],
        summary: "Get readiness status",
        description:
          "Returns readiness status for deployment and orchestration checks.",
      },
    },
    async () => ({
      status: "ready",
    }),
  );
}
