import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/client";
import { deleteConversationAction } from "@/app/admin/actions/assistant";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const conversation = await prisma.assistantConversation.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      lead: true,
    },
  });
  if (!conversation) notFound();

  return (
    <div>
      <Link href="/admin/assistant/conversations" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fog hover:text-mist">
        <ArrowLeft size={14} /> All conversations
      </Link>
      <PageHeader
        title={`Conversation ${conversation.id.slice(-8)}`}
        description={`${conversation.channel} channel · started ${conversation.createdAt.toLocaleString()} · ${conversation.messages.length} messages`}
        actions={
          <div className="flex items-center gap-3">
            <Badge tone={conversation.status === "LEAD_SUBMITTED" ? "green" : conversation.status === "LEAD_PENDING" ? "amber" : "neutral"}>
              {conversation.status.replace("_", " ").toLowerCase()}
            </Badge>
            <DeleteButton action={deleteConversationAction} id={conversation.id} confirmText="Delete this conversation and all its messages?" />
          </div>
        }
      />

      {conversation.lead && (
        <Card className="mb-6 border-emerald-500/30">
          <p className="text-sm text-mist">
            Linked lead: <Link href={`/admin/assistant/leads/${conversation.lead.id}`} className="text-electric hover:underline">{conversation.lead.reference}</Link>{" "}
            — {conversation.lead.name} ({conversation.lead.email})
          </p>
        </Card>
      )}

      {conversation.summary && (
        <Card className="mb-6">
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-fog/60">Enquiry summary</h2>
          <p className="whitespace-pre-wrap text-sm text-fog">{conversation.summary}</p>
        </Card>
      )}

      <Card>
        <div className="space-y-4">
          {conversation.messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-iris/20 text-mist"
                    : "border border-line/70 bg-panel/60 text-fog"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.content}</p>
                <p className="mt-1 text-[10px] text-fog/40">{m.createdAt.toLocaleString()}</p>
              </div>
            </div>
          ))}
          {conversation.messages.length === 0 && (
            <p className="text-sm text-fog">No messages recorded.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
