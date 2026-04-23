import type {
  MatchScorePromptDefinition,
  MatchScoreProviderResult,
} from "../match-score.types";

export interface MatchScoreAiProvider {
  scoreMatch(
    prompt: MatchScorePromptDefinition,
  ): Promise<MatchScoreProviderResult>;
}
