import type {
  MatchScorePromptDefinition,
  MatchScoreProviderResult,
} from "../match-score.types";
import type { MatchScoreAiProvider } from "./ai.provider";

interface OpenAiProviderOptions {
  apiKey: string;
  model: string;
  timeoutMs: number;
}

export class OpenAiMatchScoreProvider implements MatchScoreAiProvider {
  constructor(private readonly options: OpenAiProviderOptions) {}

  async scoreMatch(
    prompt: MatchScorePromptDefinition,
  ): Promise<MatchScoreProviderResult> {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.options.apiKey}`,
      },
      body: JSON.stringify({
        model: this.options.model,
        input: [
          {
            role: "system",
            content: [{ type: "input_text", text: prompt.systemPrompt }],
          },
          {
            role: "user",
            content: [{ type: "input_text", text: prompt.userPrompt }],
          },
        ],
      }),
      signal: AbortSignal.timeout(this.options.timeoutMs),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `OpenAI request failed with status ${response.status}: ${errorBody}`,
      );
    }

    const payload = (await response.json()) as {
      output_text?: string;
      output?: Array<{
        content?: Array<{ text?: string }>;
      }>;
    };

    const rawResponse =
      payload.output_text ??
      payload.output
        ?.flatMap((entry) => entry.content ?? [])
        .map((entry) => entry.text ?? "")
        .join("")
        .trim();

    if (!rawResponse) {
      throw new Error("OpenAI response did not contain text content");
    }

    return {
      provider: "openai",
      model: this.options.model,
      rawResponse,
    };
  }
}
