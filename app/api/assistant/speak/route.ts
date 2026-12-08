import { NextResponse } from "next/server";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { OPENAI_TTS_MODEL, OPENAI_TTS_VOICE } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

// Server-side text-to-speech. Requires OPENAI_API_KEY.
// Returns 501 when not configured — the client falls back to speechSynthesis.
export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ supported: false }, { status: 501 });
    }
    if (!rateLimit(clientKey(request, "assistant-tts"), 30, 60_000)) {
      return NextResponse.json({ error: "Too many requests." }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text.trim().slice(0, 4000) : "";
    if (!text) return NextResponse.json({ error: "text is required." }, { status: 400 });

    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_TTS_MODEL,
        voice: OPENAI_TTS_VOICE,
        input: text,
        response_format: "mp3",
      }),
    });
    if (!res.ok || !res.body) {
      return NextResponse.json({ error: "Speech synthesis failed." }, { status: 502 });
    }
    return new Response(res.body, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Speech synthesis failed." }, { status: 500 });
  }
}
