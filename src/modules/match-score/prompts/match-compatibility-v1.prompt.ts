import type {
  MatchScorePromptDefinition,
  MatchScorePromptPayload,
} from "../match-score.types";

export const MATCH_COMPATIBILITY_V1_PROMPT_VERSION = "match-compatibility-v1";

const SYSTEM_PROMPT = `You are a profile compatibility scoring assistant.

Compare two entities or profiles and determine how well they fit each other using only the data provided.

Scoring rules:
- Return a compatibility score from 0 to 10
- 0 means no meaningful fit
- 10 means an excellent fit
- Evaluate semantic compatibility, relevance, suitability, complementarity, preferences, skills, interests, qualifications, experience, and location when present
- The profile fields may be dynamic and may differ between the two entities
- Do not invent facts that are not present
- If information is limited, reduce confidence instead of guessing
- Keep the reasoning concise and practical

Return valid JSON only using this exact shape:
{
  "score": number,
  "confidence": number,
  "reasoning": string,
  "signals": [
    {
      "name": string,
      "impact": "low" | "medium" | "high",
      "summary": string
    }
  ]
}

Constraints:
- score must be between 0 and 10
- confidence must be between 0 and 1
- signals should contain only the most important reasons
- no markdown
- no extra text outside JSON`;

export function buildMatchCompatibilityV1Prompt(
  payload: MatchScorePromptPayload,
): MatchScorePromptDefinition {
  return {
    promptVersion: MATCH_COMPATIBILITY_V1_PROMPT_VERSION,
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: `Compare these two entities and determine how well they fit each other. Return JSON only.\n\nEntity A:\n${JSON.stringify(payload.itemA, null, 2)}\n\nEntity B:\n${JSON.stringify(payload.itemB, null, 2)}`,
  };
}
