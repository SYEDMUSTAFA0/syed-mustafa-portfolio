import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Badge, messageTone, EmptyState } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/client";
import { deleteMessageAction, updateMessageStatusAction } from "@/app/admin/actions/content";
import { Archive, CheckCheck, Inbox, MailOpen, Reply } from "lucide-react";

export const dynamic = "force-dynamic";

type SP = { status?: string; q?: string };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const status = sp.status ?? "";
  const q = (sp.q ?? "").trim();

  const messages = await prisma.contactMessage.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { message: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const counts = await prisma.contactMessage.groupBy({ by: ["status"], _count: true });
  const countFor = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <PageHeader
        title="Contact messages"
        description="Enquiries submitted through the public contact form. Mark as read or replied, archive or delete."
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {[
          ["", "All"], ["NEW", "New"], ["READ", "Read"], ["REPLIED", "Replied"], ["ARCHIVED", "Archived"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/admin/messages${value ? `?status=${value}` : ""}`}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              status === value
                ? "border-iris bg-iris/15 text-mist"
                : "border-line text-fog hover:border-electric hover:text-mist"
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

      {messages.length === 0 ? (
        <EmptyState
          title="No messages"
          description={status || q ? "Nothing matches the current filter." : "When someone contacts you through the site, their message appears here."}
          action={<Link href="/admin/messages" className="text-sm text-electric hover:underline">Clear filters</Link>}
        />
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`card-surface rounded-2xl p-6 ${m.status === "NEW" ? "border-electric/30" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-display font-semibold text-mist">{m.name}</h3>
                    <Badge tone={messageTone(m.status)}>{m.status.toLowerCase()}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-fog/70">
                    {m.email} · {m.createdAt.toLocaleString()}
                  </p>
                  {m.subject && <p className="mt-1 text-sm text-fog">Subject: {m.subject}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${m.email}?subject=Re: ${m.subject || "Your message"}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fog hover:border-glow hover:text-glow"
                  >
                    <Reply size={12} /> Reply
                  </a>
                  {m.status !== "READ" && (
                    <form action={updateMessageStatusAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="status" value="READ" />
                      <button className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fog hover:border-electric hover:text-mist">
                        <MailOpen size={12} /> Mark read
                      </button>
                    </form>
                  )}
                  {m.status !== "REPLIED" && (
                    <form action={updateMessageStatusAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="status" value="REPLIED" />
                      <button className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fog hover:border-emerald-500/50 hover:text-emerald-300">
                        <CheckCheck size={12} /> Replied
                      </button>
                    </form>
                  )}
                  {m.status !== "ARCHIVED" && (
                    <form action={updateMessageStatusAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="status" value="ARCHIVED" />
                      <button className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fog hover:text-mist">
                        <Archive size={12} /> Archive
                      </button>
                    </form>
                  )}
                  <DeleteButton action={deleteMessageAction} id={m.id} confirmText="Delete this message permanently?" />
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-fog">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
