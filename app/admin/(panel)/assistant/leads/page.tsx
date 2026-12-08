import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Badge, EmptyState } from "@/components/admin/ui";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

type SP = { status?: string; q?: string };

const TONES: Record<string, "green" | "amber" | "blue" | "red" | "neutral" | "violet"> = {
  NEW: "blue",
  CONTACTED: "amber",
  QUALIFIED: "violet",
  WON: "green",
  LOST: "red",
  ARCHIVED: "neutral",
};

export default async function LeadsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const status = sp.status ?? "";
  const q = (sp.q ?? "").trim();

  const leads = await prisma.assistantLead.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { company: { contains: q } }, { projectType: { contains: q } }, { reference: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const counts = await prisma.assistantLead.groupBy({ by: ["status"], _count: true });
  const countFor = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <PageHeader
        title="Assistant leads"
        description="Project enquiries captured conversationally by the AI assistant."
        actions={
          <a
            href="/api/admin/leads-export"
            className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm text-fog transition-colors hover:border-electric hover:text-mist"
          >
            <Users size={15} /> Export CSV
          </a>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {[
          ["", "All"], ["NEW", "New"], ["CONTACTED", "Contacted"], ["QUALIFIED", "Qualified"], ["WON", "Won"], ["LOST", "Lost"], ["ARCHIVED", "Archived"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/admin/assistant/leads${value ? `?status=${value}` : ""}`}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              status === value ? "border-iris bg-iris/15 text-mist" : "border-line text-fog hover:border-electric hover:text-mist"
            }`}
          >
            {label} {value && `(${countFor(value)})`}
          </Link>
        ))}
        <form method="get" className="ml-auto flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search…" className="rounded-xl border border-line bg-panel/60 px-4 py-2 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none" />
          <button className="rounded-xl border border-line px-4 py-2 text-sm text-mist hover:border-electric">Search</button>
        </form>
      </div>

      {leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="When a visitor confirms an enquiry with the assistant, it appears here."
        />
      ) : (
        <div className="space-y-3">
          {leads.map((l) => (
            <Link
              key={l.id}
              href={`/admin/assistant/leads/${l.id}`}
              className="card-surface flex flex-wrap items-center gap-4 rounded-2xl p-5 transition-colors hover:border-electric/50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display font-semibold text-mist">{l.name}</h3>
                  <Badge tone={TONES[l.status] ?? "neutral"}>{l.status.toLowerCase()}</Badge>
                  <span className="font-mono text-[11px] text-fog/50">{l.reference}</span>
                </div>
                <p className="mt-1 text-xs text-fog/70">
                  {l.email}
                  {l.company ? ` · ${l.company}` : ""} · {l.projectType || "General enquiry"}
                </p>
                {l.description && <p className="mt-1 line-clamp-1 text-sm text-fog">{l.description}</p>}
              </div>
              <p className="text-xs text-fog/50">{l.createdAt.toLocaleString()}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
