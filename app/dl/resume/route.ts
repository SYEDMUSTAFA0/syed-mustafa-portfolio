import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const [urlRow, dataRow] = await Promise.all([
    prisma.setting.findUnique({ where: { key: "resume_url" } }),
    prisma.setting.findUnique({ where: { key: "resume_data" } }),
  ]);

  const dataUrl = dataRow?.value ?? "";
  if (dataUrl.startsWith("data:application/pdf;base64,")) {
    const b64 = dataUrl.split(",")[1] ?? "";
    const buf = Buffer.from(b64, "base64");
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="Syed_Mustafa_Resume.pdf"',
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  const target = urlRow?.value || "/resume/Syed_Mustafa_Resume.pdf";
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const absolute = target.startsWith("http") ? target : `${base}${target}`;
  return NextResponse.redirect(absolute);
}
