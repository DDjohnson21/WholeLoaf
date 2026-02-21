/**
 * WholeLoaf Chat API Route
 *
 * This Next.js API route receives user messages and calls the configured AI
 * provider (OpenAI or Gemini via AI_PROVIDER) with the WholeLoaf system prompt.
 * It never executes trades or exposes API keys.
 *
 * POST /api/chat
 * Body: { message: string }
 * Response: { reply: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { generateText, isAIConfigured } from "@/lib/ai-provider";
import { WHOLELOAF_SYSTEM_PROMPT } from "@/lib/wholeloaf-prompt";

export async function POST(request: NextRequest) {
  try {
    // 1. Validate API key for configured provider (never expose it to the client)
    const { ok, error } = isAIConfigured();
    if (!ok) {
      return NextResponse.json({ error }, { status: 503 });
    }

    // 2. Parse and validate the request body
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message || message.length === 0) {
      return NextResponse.json(
        { error: "Message is required and cannot be empty." },
        { status: 400 }
      );
    }

    // Cap message length to avoid abuse
    if (message.length > 4000) {
      return NextResponse.json(
        { error: "Message is too long. Please keep it under 4000 characters." },
        { status: 400 }
      );
    }

    // 3. Call configured AI provider (OpenAI or Gemini)
    const reply = await generateText(message, {
      systemInstruction: WHOLELOAF_SYSTEM_PROMPT,
      temperature: 0.7, // Slightly creative but still grounded
      maxOutputTokens: 1024,
    });
    if (!reply) {
      return NextResponse.json(
        { error: "The assistant could not generate a response. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    // Log server-side for debugging (don't expose internals to client)
    console.error("[WholeLoaf API Error]", error);

    const message = error instanceof Error ? error.message : "Unknown error";
    const status =
      message.includes("API key") || message.includes("401")
        ? 401
        : message.includes("quota") || message.includes("429")
          ? 429
          : 500;

    const keyName = process.env.AI_PROVIDER === "openai" ? "OPENAI_API_KEY" : "GEMINI_API_KEY";
    return NextResponse.json(
      {
        error:
          status === 401
            ? `Invalid or missing API key. Check ${keyName} in .env.local.`
            : status === 429
              ? "Rate limit reached. Please try again later."
              : "Failed to get a response. Please try again.",
      },
      { status }
    );
  }
}
