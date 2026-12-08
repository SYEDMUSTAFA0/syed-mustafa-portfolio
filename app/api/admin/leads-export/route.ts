import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function csvCell(v: string): string {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const leads = await prisma.assistantLead.findMany({ orderBy: { createdAt: "desc" } });
  const header = [
    "reference", "name", "email", "phone", "company", "projectType", "enquiryType", "industry",
    "platform", "expectedUsers", "integrations", "businessProblem", "startDate", "readyToProceed",
    "existingUrl", "budgetRange", "timeline", "description", "features",
    "status", "source", "consent", "createdAt", "conversationSummary",
  ];
  const rows = leads.map((l) =>
    [
      l.reference, l.name, l.email, l.phone, l.company, l.projectType, l.enquiryType, l.industry,
      l.platform, l.expectedUsers, l.integrations, l.businessProblem, l.startDate, l.readyToProceed,
      l.existingUrl, l.budgetRange, l.timeline, l.description, l.features,
      l.status, l.source, l.consent ? "yes" : "no", l.createdAt.toISOString(), l.conversationSummary,
    ].map(csvCell).join(",")
  );

  return new NextResponse([header.join(","), ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="assistant-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
