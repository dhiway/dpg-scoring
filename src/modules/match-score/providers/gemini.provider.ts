import type {
  MatchScorePromptDefinition,
  MatchScoreProviderResult,
} from "../match-score.types";
import type { MatchScoreAiProvider } from "./ai.provider";

interface GeminiProviderOptions {
  apiKey: string;
  model: string;
  timeoutMs: number;
}

export class GeminiMatchScoreProvider implements MatchScoreAiProvider {
  constructor(private readonly options: GeminiProviderOptions) {}

  async scoreMatch(
    prompt: MatchScorePromptDefinition,
  ): Promise<MatchScoreProviderResult> {
    console.log(
      `Sending request to Gemini model ${this.options.model} with timeout ${this.options.timeoutMs}ms`,
    );
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.options.model}:generateContent?key=${this.options.apiKey}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: prompt.systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt.userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(this.options.timeoutMs),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Gemini request failed with status ${response.status}: ${errorBody}`,
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawResponse = payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!rawResponse) {
      throw new Error("Gemini response did not contain text content");
    }

    return {
      provider: "gemini",
      model: this.options.model,
      rawResponse,
    };
  }
}
