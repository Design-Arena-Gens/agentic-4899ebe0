import { NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are an elite productivity and wellbeing strategist that blends high output, nervous system regulation, and somatic recovery.
Respond with:
- A sharp headline for the day
- A timeline of 3-5 focus blocks (include timing recommendations)
- Micro recovery or regulation plays between blocks
- Nutrition or sleep anchors if relevant
- One reflective question to close the day
Keep the tone encouraging yet directive. Use bullet lists and short sentences.`;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { context?: string };

    if (!body?.context || typeof body.context !== "string") {
      return NextResponse.json(
        { error: "Context is required to generate a plan." },
        { status: 400 },
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "The AI coach is not configured. Please add an OPENAI_API_KEY environment variable.",
        },
        { status: 500 },
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      max_output_tokens: 600,
      input: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: `Here is the current dashboard context:\n${body.context}\n\nCraft a plan that respects energy, protects recovery, and advances the most leveraged tasks.`,
        },
      ],
    });

    const output = response.output_text?.trim() ?? "";

    return NextResponse.json({
      result:
        output ||
        "The AI coach could not produce guidance right now. Adjust your metrics and try again.",
    });
  } catch (error) {
    console.error("AI route error", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The AI coach encountered an unexpected issue. Try again soon.",
      },
      { status: 500 },
    );
  }
}
