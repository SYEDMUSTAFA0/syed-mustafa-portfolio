import { NextResponse } from "next/server";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { OPENAI_STT_MODEL } from "@/lib/ai/config";

export const dynamic = "force-dynamic";

// Server-side speech-to-text. Requires OPENAI_API_KEY (Whisper).
// Returns 501 when not configured — the client falls back to the Web Speech API.
export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ supported: false }, { status: 501 });
    }
    if (!rateLimit(clientKey(request, "assistant-stt"), 20, 60_000)) {
      return NextResponse.json({ error: "Too many requests." }, { status: 429 });
    }

    const form = await request.formData();
    const audio = form.get("audio");
    if (!(audio instanceof Blob) || audio.size === 0 || audio.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: "Invalid audio payload." }, { status: 400 });
    }

    const upstream = new FormData();
    upstream.append("file", audio, "speech.webm");
    upstream.append("model", OPENAI_STT_MODEL);
    upstream.append("response_format", "json");

    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: upstream,
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Transcription failed." }, { status: 502 });
    }
    const data = await res.json();
    return NextResponse.json({ text: typeof data?.text === "string" ? data.text : "" });
  } catch {
    return NextResponse.json({ error: "Transcription failed." }, { status: 500 });
  }
}
