import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge, EmptyState } from "@/components/admin/ui";
import { ActionForm, DeleteButton } from "@/components/admin/client";
import { ReindexButton } from "@/components/admin/assistant-client";
import {
  saveKnowledgeAction,
  deleteKnowledgeAction,
} from "@/app/admin/actions/assistant";
import { Pencil, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

type SP = { edit?: string; type?: string };

export default async function KnowledgePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filterType = sp.type ?? "";

  const chunks = await prisma.knowledgeChunk.findMany({
    where: filterType ? { sourceType: filterType } : {},
    orderBy: [{ sourceType: "asc" }, { sourceId: "asc" }, { updatedAt: "desc" }],
    select: {
      id: true, sourceType: true, sourceId: true, category: true,
      title: true, status: true, metadata: true, updatedAt: true,
    },
  });

  // Group chunks into documents.
  const docs = new Map<string, {
    sourceType: string; sourceId: string; title: string; category: string;
    count: number; status: string; updatedAt: Date; fullContent?: string; kind: string;
  }>();
  for (const c of chunks) {
    const key = `${c.sourceType}${c.sourceId}`;
    const d = docs.get(key);
    if (!d) {
      let meta: Record<string, unknown> = {};
      try { meta = JSON.parse(c.metadata || "{}"); } catch { /* noop */ }
      docs.set(key, {
        sourceType: c.sourceType,
        sourceId: c.sourceId,
        title: c.title,
        category: c.category,
        count: 1,
        status: c.status,
        updatedAt: c.updatedAt,
        fullContent: typeof meta.fullContent === "string" ? meta.fullContent : undefined,
        kind: typeof meta.kind === "string" ? meta.kind : "",
      });
    } else {
      d.count += 1;
      if (c.updatedAt > d.updatedAt) d.updatedAt = c.updatedAt;
      if (c.status === "DISABLED") d.status = "DISABLED";
    }
  }
  const docList = [...docs.values()].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  const editing = sp.edit ? docList.find((d) => d.sourceId === sp.edit && d.sourceType === "custom") : undefined;

  const types = [...new Set(chunks.map((c) => c.sourceType))];

  return (
    <div>
      <PageHeader
        title="Knowledge base"
        description="What the assistant is allowed to know. CMS content is ingested automatically on rebuild; custom documents are embedded immediately on save."
        actions={<ReindexButton />}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/assistant/knowledge" className={`rounded-full border px-4 py-1.5 text-xs ${!filterType ? "border-iris bg-iris/15 text-mist" : "border-line text-fog hover:text-mist"}`}>
          All
        </Link>
        {types.map((t) => (
          <Link key={t} href={`/admin/assistant/knowledge?type=${t}`} className={`rounded-full border px-4 py-1.5 text-xs capitalize ${filterType === t ? "border-iris bg-iris/15 text-mist" : "border-line text-fog hover:text-mist"}`}>
            {t}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Document list */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="mb-4 font-display text-lg font-semibold">Indexed documents</h2>
            {docList.length === 0 ? (
              <EmptyState
                title="Knowledge base is empty"
                description="Rebuild the index to ingest your CMS content, or add a custom document."
              />
            ) : (
              <ul className="divide-y divide-line/60">
                {docList.map((d) => (
                  <li key={`${d.sourceType}${d.sourceId}`} className="flex items-center gap-3 py-3">
                    <BookOpen size={15} className="shrink-0 text-iris/70" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-mist">{d.title || d.sourceId || "Untitled"}</p>
                      <p className="text-[11px] text-fog/60">
                        {d.sourceType} · {d.category} · {d.count} chunk{d.count === 1 ? "" : "s"} · {d.updatedAt.toLocaleDateString()}
                      </p>
                    </div>
                    <Badge tone={d.status === "ACTIVE" ? "green" : "amber"}>{d.status.toLowerCase()}</Badge>
                    {d.sourceType === "custom" && (
                      <>
                        <Link href={`/admin/assistant/knowledge?edit=${encodeURIComponent(d.sourceId)}`} className="rounded-lg p-1.5 text-fog hover:bg-panel hover:text-mist" title="Edit">
                          <Pencil size={14} />
                        </Link>
                        <DeleteButton action={deleteKnowledgeAction} id={d.sourceId} confirmText="Delete this knowledge document and its chunks?" label="" />
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Add / edit custom doc */}
        <div>
          <Card>
            <h2 className="mb-1 font-display text-lg font-semibold">{editing ? "Edit document" : "Add knowledge"}</h2>
            <p className="mb-4 text-xs text-fog">
              Custom facts the assistant should know — FAQs, service details, pricing guidance, policies. Content is chunked and embedded on save.
            </p>
            <ActionForm action={saveKnowledgeAction}>
              {editing && <input type="hidden" name="id" value={editing.sourceId} />}
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-fog/70">Title</label>
                  <input name="title" required defaultValue={editing?.title ?? ""} placeholder="e.g. Pricing guidance" className="w-full rounded-xl border border-line bg-panel/60 px-3.5 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-fog/70">Category</label>
                  <input name="category" defaultValue={editing?.category || "general"} placeholder="general" className="w-full rounded-xl border border-line bg-panel/60 px-3.5 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-fog/70">Content</label>
                  <textarea name="content" required rows={10} defaultValue={editing?.fullContent ?? ""} placeholder="Write the knowledge text the assistant may use…" className="w-full rounded-xl border border-line bg-panel/60 px-3.5 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none" />
                </div>
              </div>
            </ActionForm>
            {editing && (
              <p className="mt-3 text-xs text-fog/60">
                Editing <Link href="/admin/assistant/knowledge" className="text-electric hover:underline">cancel</Link>
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
