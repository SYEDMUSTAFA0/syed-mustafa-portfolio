import { prisma } from "@/lib/prisma";
import { PageHeader, Badge, EmptyState } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { admin: { select: { name: true, email: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Activity logs"
        description="Audit trail of admin actions — logins, content changes, imports and deletions."
      />
      {logs.length === 0 ? (
        <EmptyState title="No activity yet" description="Admin actions will appear here." />
      ) : (
        <div className="card-surface overflow-hidden rounded-2xl">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fog/60">
                <th className="px-5 py-4 font-medium">When</th>
                <th className="px-4 py-4 font-medium">Admin</th>
                <th className="px-4 py-4 font-medium">Action</th>
                <th className="px-4 py-4 font-medium">Entity</th>
                <th className="px-5 py-4 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-fog/70">
                    {l.createdAt.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-fog">{l.admin?.name ?? "System"}</td>
                  <td className="px-4 py-3.5">
                    <Badge tone={l.action.includes("delete") ? "red" : l.action.includes("login") ? "blue" : "neutral"}>
                      {l.action.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-fog">{l.entity || "—"}</td>
                  <td className="max-w-64 truncate px-5 py-3.5 text-xs text-fog/70">{l.detail || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
