import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader, Card, Badge } from "@/components/admin/ui";
import { revokeOtherSessionsFormAction } from "@/app/admin/actions/auth";
import { LogOut, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  const admin = await requireAdmin();
  const sessions = await prisma.session.findMany({
    where: { userId: admin.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Security" description="Session management and authentication safeguards." />
      <div className="space-y-6">
        <Card>
          <h2 className="font-display mb-4 flex items-center gap-2 text-lg font-semibold">
            <ShieldCheck size={18} className="text-emerald-300" /> Active sessions
          </h2>
          <ul className="divide-y divide-line/60">
            {sessions.map((s, i) => (
              <li key={s.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="text-mist">Session {sessions.length - i}</p>
                  <p className="text-xs text-fog/60">
                    Created {s.createdAt.toLocaleString()} · Expires {s.expiresAt.toLocaleDateString()}
                  </p>
                </div>
                {i === sessions.length - 1 && <Badge tone="green">current</Badge>}
              </li>
            ))}
          </ul>
          <form action={revokeOtherSessionsFormAction} className="mt-5">
            <button className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm text-fog transition-colors hover:border-red-500/50 hover:text-red-300">
              <LogOut size={14} /> Sign out all other devices
            </button>
          </form>
        </Card>

        <Card>
          <h2 className="font-display mb-3 text-lg font-semibold">Safeguards in place</h2>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-fog">
            <li>Bcrypt-hashed passwords (cost 12)</li>
            <li>HttpOnly, SameSite=Lax session cookies; tokens stored hashed in DB</li>
            <li>7-day session expiry with automatic cleanup on access</li>
            <li>Login rate limiting (8 attempts / 5 min per account)</li>
            <li>All admin routes & server actions require an authenticated session</li>
            <li>Contact form honeypot + rate limiting</li>
            <li>Full activity audit log</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
