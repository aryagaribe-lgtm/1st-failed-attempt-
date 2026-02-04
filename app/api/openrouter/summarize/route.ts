import { openRouter } from "@/lib/openrouter/client";
import { buildSummaryPrompt } from "@/lib/openrouter/prompts/summary";
import { getModelForTask } from "@/lib/openrouter/models";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      transcript,
      participants = [],
      meetingType = "General",
      duration = "Unknown",
    } = body;

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcript is required" },
        { status: 400 }
      );
    }

    const participantList =
      Array.isArray(participants) ? participants.join(", ") : String(participants);

    const systemPrompt = buildSummaryPrompt({
      transcript,
      participants: participantList || "Unknown",
      meetingType,
      duration,
    });

    const messages = [
      {
        role: "system" as const,
        content: systemPrompt,
      },
      {
        role: "user" as const,
        content: "Generate the meeting summary based on the transcript.",
      },
    ];

    const model = getModelForTask("summary");

    const response = await openRouter.chatCompletion({
      messages,
      model,
      temperature: 0.3,
      max_tokens: 1500,
      stream: false,
    });

    if (response && typeof response === "object" && "choices" in response) {
      const result = response as {
        choices: Array<{ message: { content: string } }>;
        model: string;
        usage?: { prompt_tokens: number; completion_tokens: number };
      };

      return NextResponse.json({
        summary: result.choices[0]?.message?.content ?? "",
        model: result.model,
        usage: result.usage,
      });
    }

    return NextResponse.json(
      { error: "Invalid response from AI" },
      { status: 500 }
    );
  } catch (error) {
    console.error("Summary generation error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate summary",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
