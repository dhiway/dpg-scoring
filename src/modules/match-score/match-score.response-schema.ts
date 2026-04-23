import { z } from "zod";

export const MatchScoreAiSignalSchema = z.object({
  name: z.string().trim().min(1),
  impact: z.enum(["low", "medium", "high"]),
  summary: z.string().trim().min(1),
});

export const MatchScoreAiResponseSchema = z.object({
  score: z.number().min(0).max(10),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().trim().min(1),
  signals: z.array(MatchScoreAiSignalSchema).max(5).default([]),
});

export function extractJsonObject(rawResponse: string) {
  const trimmed = rawResponse.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI provider response did not contain a JSON object");
  }

  return trimmed.slice(start, end + 1);
}
