import type {
  MatchScorePromptDefinition,
  MatchScorePromptPayload,
  MatchScoreVersion,
} from "../match-score.types";
import {
  buildMatchCompatibilityV1Prompt,
  MATCH_COMPATIBILITY_V1_PROMPT_VERSION,
} from "./match-compatibility-v1.prompt";

type MatchScorePromptBuilder = (
  payload: MatchScorePromptPayload,
) => MatchScorePromptDefinition;

const promptBuilders = new Map<string, MatchScorePromptBuilder>([
  [MATCH_COMPATIBILITY_V1_PROMPT_VERSION, buildMatchCompatibilityV1Prompt],
]);

const promptVersionsByApiVersion: Record<MatchScoreVersion, string> = {
  v1: MATCH_COMPATIBILITY_V1_PROMPT_VERSION,
};

export function buildMatchScorePrompt(
  apiVersion: MatchScoreVersion,
  requestedPromptVersion: string,
  payload: MatchScorePromptPayload,
) {
  const fallbackPromptVersion = promptVersionsByApiVersion[apiVersion];
  const promptVersion = requestedPromptVersion || fallbackPromptVersion;
  const promptBuilder = promptBuilders.get(promptVersion);

  if (!promptBuilder) {
    throw new Error(`Unsupported prompt version: ${promptVersion}`);
  }

  return promptBuilder(payload);
}

export { MATCH_COMPATIBILITY_V1_PROMPT_VERSION };
