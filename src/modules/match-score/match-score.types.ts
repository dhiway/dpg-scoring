export type MatchScoreVersion = "v1";
export type MatchScoreBand = "low" | "medium" | "high";
export type MatchScoreProviderName = "gemini" | "openai";

export interface MatchScoreSignal {
  name: string;
  impact: "low" | "medium" | "high";
  summary: string;
}

export interface NormalizedDpgItem {
  itemNetwork: string;
  itemDomain: string;
  itemType: string;
  itemInstanceUrl: string;
  itemSchemaUrl: string;
  itemLatitude?: number | null;
  itemLongitude?: number | null;
  itemState: Record<string, unknown>;
}

export interface MatchScorePromptPayload {
  itemA: NormalizedDpgItem;
  itemB: NormalizedDpgItem;
}

export interface MatchScorePromptDefinition {
  promptVersion: string;
  systemPrompt: string;
  userPrompt: string;
}

export interface MatchScoreProviderResult {
  provider: MatchScoreProviderName;
  model: string;
  rawResponse: string;
}
