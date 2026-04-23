import type { FastifyInstance } from "fastify";

export async function registerRootRoute(app: FastifyInstance) {
  app.get(
    "/",
    {
      schema: {
        tags: ["system"],
        summary: "Get service status",
        description: "Returns a minimal service status payload.",
      },
    },
    async () => ({
      service: "dpg-scoring",
      status: "ok",
    }),
  );
}
