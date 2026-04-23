import type { FastifyInstance } from "fastify";
import { registerHealthRoute } from "../routes/health.route";
import { registerReadinessRoute } from "../routes/readiness.route";
import { registerRootRoute } from "../routes/root.route";
import { registerMatchScoreRoute } from "../modules/match-score/match-score.route";

export async function registerRoutes(app: FastifyInstance) {
  await registerRootRoute(app);
  await registerHealthRoute(app);
  await registerReadinessRoute(app);

  await app.register(
    async function registerApiV1Routes(apiV1App) {
      apiV1App.addHook("preHandler", apiV1App.authenticateRequest);
      await registerMatchScoreRoute(apiV1App);
    },
    {
      prefix: "/api/v1",
    },
  );
}
