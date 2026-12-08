import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Badge, EmptyState } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/client";
import { deleteConversationAction } from "@/app/admin/actions/assistant";
import { MessageSquare } from "lucide-react";

export const dynamic = "force-dynamic";

type SP = { status?: string; channel?: string };

const STATUS_TONE: Record<string, "green" | "amber" | "blue" | "neutral"> = {
  ACTIVE: "blue",
  LEAD_PENDING: "amber",
  LEAD_SUBMITTED: "green",
  CLOSED: "neutral",
};

export default async function ConversationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const status = sp.status ?? "";
  const channel = sp.channel ?? "";

  const conversations = await prisma.assistantConversation.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(channel ? { channel } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { _count: { select: { messages: true } } },
  });

  const counts = await prisma.assistantConversation.groupBy({ by: ["status"], _count: true });
  const countFor = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <PageHeader
        title="Assistant conversations"
        description="Visitor sessions with the AI assistant — text and voice. Open a conversation to review the full transcript."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          ["", "All"],
          ["ACTIVE", "Active"],
          ["LEAD_PENDING", "Lead pending"],
          ["LEAD_SUBMITTED", "Lead submitted"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/admin/assistant/conversations${value ? `?status=${value}` : ""}`}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              status === value ? "border-iris bg-iris/15 text-mist" : "border-line text-fog hover:border-electric hover:text-mist"
            }`}
          >
            {label} {value && `(${countFor(value)})`}
          </Link>
        ))}
        <span className="mx-2 hidden h-5 w-px bg-line sm:block" />
        {[
          ["", "Any channel"],
          ["text", "Text"],
          ["voice", "Voice"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/admin/assistant/conversations?channel=${value}`}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              channel === value ? "border-electric bg-electric/15 text-mist" : "border-line text-fog hover:border-electric hover:text-mist"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          description="When visitors chat or talk to the assistant, sessions appear here."
        />
      ) : (
        <div className="card-surface overflow-hidden rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fog/60">
                <th className="px-5 py-3 font-medium">Session</th>
                <th className="px-5 py-3 font-medium">Channel</th>
                <th className="px-5 py-3 font-medium">Messages</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Last activity</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {conversations.map((c) => (
                <tr key={c.id} className="hover:bg-panel/40">
                  <td className="px-5 py-3">
                    <Link href={`/admin/assistant/conversations/${c.id}`} className="font-mono text-xs text-electric hover:underline">
                      {c.id.slice(-8)}
                    </Link>
                    {c.summary && <p className="mt-0.5 max-w-[220px] truncate text-xs text-fog/60">{c.summary}</p>}
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={c.channel === "voice" ? "violet" : "neutral"}>{c.channel}</Badge>
                  </td>
                  <td className="px-5 py-3 text-fog">{c._count.messages}</td>
                  <td className="px-5 py-3">
                    <Badge tone={STATUS_TONE[c.status] ?? "neutral"}>{c.status.replace("_", " ").toLowerCase()}</Badge>
                  </td>
                  <td className="px-5 py-3 text-fog">{c.updatedAt.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right">
                    <DeleteButton action={deleteConversationAction} id={c.id} confirmText="Delete this conversation and all its messages?" label="" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 flex items-center gap-1.5 text-xs text-fog/50">
        <MessageSquare size={12} /> Conversations expire automatically after 14 days of inactivity.
      </p>
    </div>
  );
}
