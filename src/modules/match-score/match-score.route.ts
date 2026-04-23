import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { calculateMatchScoreController } from "./match-score.controller";
import {
  MatchScoreRequestSchema,
  MatchScoreResponseSchema,
  type MatchScoreRequest,
} from "./match-score.schema";
import { createMatchScoreService } from "./match-score.service";

const ErrorResponseSchema = z.object({
  message: z.string(),
});

export async function registerMatchScoreRoute(app: FastifyInstance) {
  const matchScoreService = createMatchScoreService(app.appConfig, app.redis);

  app.withTypeProvider<ZodTypeProvider>().post(
    "/scores/match",
    {
      schema: {
        tags: ["match-score"],
        summary: "Calculate profile match score",
        description:
          "Compares two DPG entities or profiles using the configured AI provider and returns a compatibility score from 0 to 10.",
        operationId: "calculateMatchScore",
        security: [
          {
            DpgKey: [],
            DpgTimestamp: [],
            DpgNonce: [],
            DpgSignature: [],
          },
        ],
        body: MatchScoreRequestSchema,
        response: {
          200: MatchScoreResponseSchema,
          401: ErrorResponseSchema,
          500: ErrorResponseSchema,
        },
      },
    },
    async (request) =>
      calculateMatchScoreController(
        request.body as MatchScoreRequest,
        matchScoreService,
      ),
  );
}
