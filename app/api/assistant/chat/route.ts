import { NextResponse } from "next/server";
import { getAssistantConfig, handleVisitorMessage } from "@/lib/assistant/service";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const cfg = await getAssistantConfig();
  return NextResponse.json(cfg);
}

export async function POST(request: Request) {
  try {
    // Generous limit: ~30 messages/minute per IP.
    if (!rateLimit(clientKey(request, "assistant"), 30, 60_000)) {
      return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
    }
    const body = await request.json().catch(() => null);
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId.slice(0, 128) : "";
    const message = typeof body?.message === "string" ? body.message : "";
    const channel = body?.channel === "voice" ? "voice" : "text";

    if (!sessionId || !message.trim()) {
      return NextResponse.json({ error: "sessionId and message are required." }, { status: 400 });
    }

    const result = await handleVisitorMessage(sessionId, message, channel);
    return NextResponse.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Assistant error.";
    if (msg === "EMPTY_MESSAGE") {
      return NextResponse.json({ error: "Empty message." }, { status: 400 });
    }
    return NextResponse.json({ error: "The assistant is unavailable right now." }, { status: 500 });
  }
}
