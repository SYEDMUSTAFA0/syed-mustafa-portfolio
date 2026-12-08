import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, StatCard, Badge } from "@/components/admin/ui";
import { ReindexButton } from "@/components/admin/assistant-client";
import { chatProvider, sttProvider, ttsProvider } from "@/lib/ai/config";
import { Bot, Database, MessageSquare, Users, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AssistantAdminPage() {
  const [chunkCount, convCount, leadCount, newLeads, byType] = await Promise.all([
    prisma.knowledgeChunk.count({ where: { status: "ACTIVE" } }),
    prisma.assistantConversation.count(),
    prisma.assistantLead.count(),
    prisma.assistantLead.count({ where: { status: "NEW" } }),
    prisma.knowledgeChunk.groupBy({ by: ["sourceType"], _count: true }),
  ]);

  const provider = chatProvider();
  const latestChunks = await prisma.knowledgeChunk.findMany({
    orderBy: { updatedAt: "desc" },
    take: 5,
    select: { id: true, title: true, sourceType: true, updatedAt: true },
  });

  return (
    <div>
      <PageHeader
        title="AI Personal Assistant"
        description="Mustafa AI — Syed Mustafa's 24/7 AI personal representative. Manage its knowledge base, conversations, leads and configuration."
        actions={<ReindexButton />}
      />

      {!provider && (
        <Card className="mb-6 border-amber-500/40">
          <p className="text-sm text-amber-200">
            <strong>No AI provider configured.</strong> Add <code className="rounded bg-panel px-1.5 py-0.5 text-xs">GEMINI_API_KEY</code> (free tier via AI Studio) or{" "}
            <code className="rounded bg-panel px-1.5 py-0.5 text-xs">OPENAI_API_KEY</code> to <code className="rounded bg-panel px-1.5 py-0.5 text-xs">.env.local</code>, then restart and rebuild the index.
          </p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Knowledge chunks" value={chunkCount} hint="Active indexed entries" />
        <StatCard label="Conversations" value={convCount} hint="Visitor sessions" />
        <StatCard label="Leads captured" value={leadCount} hint={`${newLeads} new`} />
        <Card>
          <p className="text-xs font-medium uppercase tracking-wider text-fog/60">Providers</p>
          <div className="mt-3 space-y-1.5 text-sm">
            <p className="flex items-center gap-2 text-mist">
              <Bot size={14} className="text-iris" /> Chat/embeddings:{" "}
              <Badge tone={provider ? "green" : "red"}>{provider ?? "none"}</Badge>
            </p>
            <p className="flex items-center gap-2 text-mist">
              <MessageSquare size={14} className="text-iris" /> Speech-to-text:{" "}
              <Badge tone={sttProvider() === "none" ? "amber" : "green"}>{sttProvider()}</Badge>
            </p>
            <p className="flex items-center gap-2 text-mist">
              <Users size={14} className="text-iris" /> Text-to-speech:{" "}
              <Badge tone={ttsProvider() === "none" ? "amber" : "green"}>{ttsProvider()}</Badge>
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Knowledge sources</h2>
            <Link href="/admin/assistant/knowledge" className="inline-flex items-center gap-1 text-xs text-electric hover:underline">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          {byType.length === 0 ? (
            <p className="text-sm text-fog">No knowledge indexed yet. Click “Rebuild knowledge index” to ingest CMS content.</p>
          ) : (
            <ul className="space-y-2">
              {byType.map((t) => (
                <li key={t.sourceType} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-fog">{t.sourceType}</span>
                  <Badge tone="neutral">{t._count} chunks</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recently indexed</h2>
            <Database size={16} className="text-fog/50" />
          </div>
          {latestChunks.length === 0 ? (
            <p className="text-sm text-fog">Nothing indexed yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {latestChunks.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-mist">{c.title || c.sourceType}</p>
                    <p className="text-[11px] text-fog/60">
                      {c.sourceType} · {c.updatedAt.toLocaleString()}
                    </p>
                  </div>
                  <Badge tone="neutral">{c.sourceType}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/assistant/knowledge", title: "Knowledge base", desc: "View indexed chunks, add custom knowledge documents, rebuild the index." },
          { href: "/admin/assistant/conversations", title: "Conversations", desc: "Review visitor chats, transcripts and interaction types." },
          { href: "/admin/assistant/leads", title: "Leads", desc: "Qualified project enquiries captured by the assistant, with status and notes." },
          { href: "/admin/assistant/settings", title: "Configuration", desc: "Assistant name, personality, welcome message, voice and enable toggles." },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="card-surface group rounded-2xl p-5 transition-colors hover:border-electric/50">
            <h3 className="font-display font-semibold text-mist group-hover:text-electric">{l.title}</h3>
            <p className="mt-1.5 text-sm text-fog">{l.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
