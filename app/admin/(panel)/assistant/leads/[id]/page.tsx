import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge } from "@/components/admin/ui";
import { ActionForm, DeleteButton } from "@/components/admin/client";
import {
  updateLeadStatusAction,
  updateLeadNotesAction,
  deleteLeadAction,
} from "@/app/admin/actions/assistant";
import { ArrowLeft, Mail, Building2, Calendar, Wallet, Globe, MessageSquare } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "LOST", "ARCHIVED"];
const TONES: Record<string, "green" | "amber" | "blue" | "red" | "neutral" | "violet"> = {
  NEW: "blue", CONTACTED: "amber", QUALIFIED: "violet", WON: "green", LOST: "red", ARCHIVED: "neutral",
};

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await prisma.assistantLead.findUnique({ where: { id } });
  if (!lead) notFound();

  let features: string[] = [];
  try { features = JSON.parse(lead.features || "[]"); } catch { /* noop */ }

  const fields: [string, string, React.ReactNode][] = [
    ["Email", lead.email, <Mail key="m" size={13} />],
    ["Phone", lead.phone, null],
    ["Company", lead.company, <Building2 key="b" size={13} />],
    ["Project type", lead.projectType, null],
    ["Enquiry type", lead.enquiryType, null],
    ["Industry", lead.industry, null],
    ["Platform", lead.platform, <Globe key="g" size={13} />],
    ["Expected users/sellers", lead.expectedUsers, null],
    ["Integrations", lead.integrations !== "[]" ? lead.integrations : "", null],
    ["Existing website", lead.existingUrl, null],
    ["Desired start", lead.startDate, <Calendar key="c" size={13} />],
    ["Ready to proceed", lead.readyToProceed, null],
    ["Budget range", lead.budgetRange, <Wallet key="w" size={13} />],
    ["Timeline", lead.timeline, <Calendar key="c2" size={13} />],
  ].filter(([, v]) => v) as [string, string, React.ReactNode][];

  return (
    <div>
      <Link href="/admin/assistant/leads" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fog hover:text-mist">
        <ArrowLeft size={14} /> All leads
      </Link>
      <PageHeader
        title={`${lead.name} — ${lead.projectType || "Enquiry"}`}
        description={`${lead.reference} · captured ${lead.createdAt.toLocaleString()} via ${lead.source}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={TONES[lead.status] ?? "neutral"}>{lead.status.toLowerCase()}</Badge>
            <DeleteButton action={deleteLeadAction} id={lead.id} confirmText="Delete this lead permanently?" />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-fog/60">Requirement</h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-mist">{lead.description}</p>
            {features.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-fog/60">Key features</p>
                <div className="flex flex-wrap gap-2">
                  {features.map((f) => <Badge key={f} tone="neutral">{f}</Badge>)}
                </div>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-fog/60">
              <MessageSquare size={13} /> Conversation summary
            </h2>
            <p className="whitespace-pre-wrap text-sm text-fog">{lead.conversationSummary || "—"}</p>
            {lead.conversationId && (
              <Link href={`/admin/assistant/conversations/${lead.conversationId}`} className="mt-3 inline-block text-xs text-electric hover:underline">
                View full transcript →
              </Link>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-fog/60">Contact & details</h2>
            <dl className="space-y-3 text-sm">
              {fields.map(([label, value, icon]) => (
                <div key={label} className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-fog/70">{icon}{label}</dt>
                  <dd className="text-right text-mist">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 border-t border-line/60 pt-4">
              <p className="mb-2 text-xs text-fog/60">Consent to be contacted: {lead.consent ? "yes" : "no"}</p>
              <a href={`mailto:${lead.email}?subject=Re: Your project enquiry ${lead.reference}`} className="text-sm text-electric hover:underline">
                Reply by email →
              </a>
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-fog/60">Status</h2>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <form key={s} action={updateLeadStatusAction}>
                  <input type="hidden" name="id" value={lead.id} />
                  <input type="hidden" name="status" value={s} />
                  <button
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      lead.status === s ? "border-iris bg-iris/15 text-mist" : "border-line text-fog hover:border-electric hover:text-mist"
                    }`}
                  >
                    {s.toLowerCase()}
                  </button>
                </form>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-fog/60">Internal notes</h2>
            <ActionForm action={updateLeadNotesAction}>
              <input type="hidden" name="id" value={lead.id} />
              <textarea
                name="notes"
                rows={5}
                defaultValue={lead.notes}
                placeholder="Add follow-up notes…"
                className="w-full rounded-xl border border-line bg-panel/60 px-3.5 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
              />
            </ActionForm>
          </Card>
        </div>
      </div>
    </div>
  );
}
