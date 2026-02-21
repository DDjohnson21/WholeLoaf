/**
 * AI Provider - Switch between OpenAI and Gemini via environment variables
 *
 * Set in .env.local:
 *   AI_PROVIDER=openai   → uses OPENAI_API_KEY + OPENAI_MODEL
 *   AI_PROVIDER=gemini   → uses GEMINI_API_KEY + GEMINI_MODEL
 *
 * Default: gemini (if AI_PROVIDER not set)
 */

export type AIProvider = "openai" | "gemini";

export function getAIProvider(): AIProvider {
  const v = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  return v === "openai" ? "openai" : "gemini";
}

export function getAIConfig() {
  const provider = getAIProvider();
  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    return { provider: "openai" as const, apiKey, model };
  }
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  return { provider: "gemini" as const, apiKey, model };
}

export function isAIConfigured(): { ok: boolean; error?: string } {
  const { provider, apiKey } = getAIConfig();
  const placeholder = provider === "openai" ? "your-openai-api-key-here" : "your-gemini-api-key-here";
  const keyEnv = provider === "openai" ? "OPENAI_API_KEY" : "GEMINI_API_KEY";
  if (!apiKey || apiKey === placeholder) {
    return {
      ok: false,
      error: `${keyEnv} is not configured. Add it to .env.local (using AI_PROVIDER=${provider}).`,
    };
  }
  return { ok: true };
}

export interface GenerateOptions {
  systemInstruction?: string;
  maxOutputTokens?: number;
  temperature?: number;
  jsonMode?: boolean;
}

export async function generateText(
  userMessage: string,
  options: GenerateOptions = {}
): Promise<string> {
  const { provider, apiKey, model } = getAIConfig();
  const {
    systemInstruction = "",
    maxOutputTokens = 1024,
    temperature = 0.7,
    jsonMode = false,
  } = options;

  if (provider === "openai") {
    const { default: OpenAI } = await import("openai");
    const client = new OpenAI({ apiKey });
    const messages: { role: "system" | "user"; content: string }[] = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: userMessage });

    const params: Parameters<typeof client.chat.completions.create>[0] = {
      model,
      messages,
      max_completion_tokens: maxOutputTokens,
      temperature,
      stream: false,
    };
    if (jsonMode) {
      params.response_format = { type: "json_object" };
    }

    const response = await client.chat.completions.create(params);
    if ("choices" in response) {
      const text = response.choices?.[0]?.message?.content?.trim();
      if (!text) {
        throw new Error("OpenAI returned no content");
      }
      return text;
    }
    throw new Error("OpenAI streaming response not supported");
  }

  // Gemini
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });
  const config: Record<string, unknown> = {
    systemInstruction: systemInstruction || undefined,
    temperature,
    maxOutputTokens,
  };
  if (jsonMode) {
    config.responseMimeType = "application/json";
  }

  const response = await ai.models.generateContent({
    model,
    contents: userMessage,
    config: config as Parameters<typeof ai.models.generateContent>[0]["config"],
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Gemini returned no content");
  }
  return text;
}
