import { z } from "zod";

const DpgItemStateSchema = z.record(z.unknown());

export const DpgItemSchema = z.object({
  item_network: z.string().trim().min(1),
  item_domain: z.string().trim().min(1),
  item_type: z.string().trim().min(1),
  item_id: z.string().trim().min(1),
  item_instance_url: z.string().trim().min(1),
  item_schema_url: z.string().trim().min(1),
  item_state: DpgItemStateSchema,
  item_latitude: z.number().nullable().optional(),
  item_longitude: z.number().nullable().optional(),
  created_by: z.string().trim().min(1).optional(),
  created_at: z.string().trim().min(1).optional(),
  updated_at: z.string().trim().min(1).optional(),
});

export const MatchScoreRequestSchema = z.object({
  itemA: DpgItemSchema,
  itemB: DpgItemSchema,
  version: z.literal("v1").default("v1"),
  promptVersion: z.string().trim().min(1).optional(),
});

export const MatchScoreSignalSchema = z.object({
  name: z.string(),
  impact: z.enum(["low", "medium", "high"]),
  summary: z.string(),
});

export const MatchScoreResponseSchema = z.object({
  score: z.number().min(0).max(10),
  band: z.enum(["low", "medium", "high"]),
  confidence: z.number().min(0).max(1),
  version: z.literal("v1"),
  promptVersion: z.string(),
  provider: z.enum(["gemini", "openai"]),
  model: z.string(),
  reasoning: z.string(),
  signals: z.array(MatchScoreSignalSchema).max(5),
});

export type MatchScoreRequest = z.infer<typeof MatchScoreRequestSchema>;
export type MatchScoreResponse = z.infer<typeof MatchScoreResponseSchema>;
