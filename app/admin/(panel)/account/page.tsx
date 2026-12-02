import { requireAdmin } from "@/lib/auth";
import { PageHeader, Card } from "@/components/admin/ui";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Admin account" description="Your profile and credentials." />
      <div className="space-y-6">
        <Card>
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-iris font-display text-xl font-bold text-white">
              {admin.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="font-display text-lg font-semibold">{admin.name}</p>
              <p className="text-sm text-fog">{admin.email}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                <ShieldCheck size={13} /> Role: {admin.role} · Member since {admin.createdAt.toLocaleDateString()}
              </p>
            </div>
          </div>
        </Card>
        <PasswordForm />
        <Card>
          <h2 className="font-display mb-2 text-lg font-semibold">Account recovery</h2>
          <p className="text-sm leading-relaxed text-fog">
            Forgot your password? On the server, run{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">npm run admin:reset</code> and
            follow the prompts to set a new one — or update <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">ADMIN_PASSWORD</code>{" "}
            in your environment and re-run <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">npm run db:seed</code>.
          </p>
        </Card>
      </div>
    </div>
  );
}
