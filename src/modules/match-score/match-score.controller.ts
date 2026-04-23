import type { MatchScoreRequest } from "./match-score.schema";
import { createMatchScoreService } from "./match-score.service";

export async function calculateMatchScoreController(
  input: MatchScoreRequest,
  matchScoreService: ReturnType<typeof createMatchScoreService>,
) {
  return matchScoreService.calculate(input);
}
