import { PageHeader, Badge, EmptyState, Card } from "@/components/admin/ui";
import { GitHubSyncButton } from "@/components/admin/GitHubSyncButton";
import { importRepoAction } from "@/app/admin/actions/content";
import { prisma } from "@/lib/prisma";
import { ExternalLink, Star } from "lucide-react";
import { GithubIcon } from "@/components/BrandIcons";

export const dynamic = "force-dynamic";

type GhRepo = {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  private: boolean;
};

async function fetchRepos(): Promise<GhRepo[]> {
  try {
    const headers: Record<string, string> = {
      "User-Agent": "syed-mustafa-portfolio",
      Accept: "application/vnd.github+json",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch("https://api.github.com/users/SYEDMUSTAFA0/repos?per_page=100&sort=pushed", {
      headers,
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    return (await res.json()) as GhRepo[];
  } catch {
    return [];
  }
}

export default async function GitHubPage() {
  const [repos, importedUrls] = await Promise.all([
    fetchRepos(),
    prisma.project.findMany({ where: { source: "github" }, select: { githubUrl: true } }),
  ]);
  const imported = new Set(importedUrls.map((p) => p.githubUrl));
  const own = repos.filter((r) => !r.fork);

  return (
    <div>
      <PageHeader
        title="GitHub integration"
        description="Sync public repositories from github.com/SYEDMUSTAFA0 and import them as project drafts. Imported repos stay drafts until you review and publish them."
        actions={<GitHubSyncButton />}
      />

      {!process.env.GITHUB_TOKEN && (
        <Card className="mb-6 border-amber-500/30">
          <p className="text-sm text-amber-200">
            <strong>Tip:</strong> set <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">GITHUB_TOKEN</code> in
            environment variables for higher API rate limits (optional for public data).
          </p>
        </Card>
      )}

      {own.length === 0 ? (
        <EmptyState title="No repositories found" description="The GitHub API returned no public repos, or the request failed." />
      ) : (
        <div className="card-surface overflow-hidden rounded-2xl">
          <ul className="divide-y divide-line/60">
            {own.map((r) => {
              const isImported = imported.has(r.html_url);
              return (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-fog">
                      <GithubIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <a href={r.html_url} target="_blank" rel="noreferrer" className="text-sm font-medium text-mist hover:text-electric">
                          {r.name}
                        </a>
                        {r.language && <Badge tone="violet">{r.language}</Badge>}
                        {r.fork && <Badge>fork</Badge>}
                        {isImported && <Badge tone="green">imported</Badge>}
                      </div>
                      <p className="mt-1 line-clamp-2 max-w-xl text-xs text-fog">{r.description || "No description"}</p>
                      <p className="mt-1.5 flex items-center gap-3 text-[11px] text-fog/60">
                        <span className="inline-flex items-center gap-1"><Star size={11} /> {r.stargazers_count}</span>
                        <span>pushed {new Date(r.pushed_at).toLocaleDateString()}</span>
                        {r.homepage && (
                          <a href={r.homepage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-electric hover:underline">
                            demo <ExternalLink size={10} />
                          </a>
                        )}
                      </p>
                    </div>
                  </div>
                  {!isImported && (
                    <form action={importRepoAction}>
                      <input type="hidden" name="repo" value={JSON.stringify(r)} />
                      <button className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-medium text-fog transition-colors hover:border-electric hover:text-mist">
                        Import as draft
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
