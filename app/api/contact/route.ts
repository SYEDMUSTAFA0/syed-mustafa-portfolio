import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    if (!rateLimit(clientKey(request, "contact"), 5, 60_000)) {
      return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
    }
    const body = await request.json();
    const { name, email, subject, message, website } = body ?? {};

    // Honeypot: bots fill hidden "website" field
    if (typeof website === "string" && website.trim() !== "") {
      return NextResponse.json({ ok: true });
    }
    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof message !== "string" || !message.trim() ||
      message.length > 5000
    ) {
      return NextResponse.json({ error: "Please provide a valid name, email and message." }, { status: 400 });
    }

    await prisma.contactMessage.create({
      data: {
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        subject: typeof subject === "string" ? subject.trim().slice(0, 200) : "",
        message: message.trim(),
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}
