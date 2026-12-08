// Enrich GitHub-sourced projects: repo OG thumbnail + README-based description.
// Run: npx tsx scripts/enrich-github.ts
import { PrismaClient } from "@prisma/client";
import { fetchSiteMetadata } from "../lib/import-meta";

const prisma = new PrismaClient();
const UA = "portfolio-enrich/1.0";

function ghHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    "User-Agent": UA,
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

function mdToText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/\|/g, " ")
    .replace(/[*_`]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function firstParagraphs(text: string, maxChars = 1400): string {
  const paras = text.split(/\n{2,}/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  let out = "";
  for (const p of paras) {
    // skip badge/license/install boilerplate lines
    if (/^(npm|yarn|pnpm|pip|clone|install|usage|getting started|license|build|demo|screenshot)/i.test(p) && p.length < 120) continue;
    if ((out + "\n\n" + p).length > maxChars) break;
    out = out ? out + "\n\n" + p : p;
    if (out.length > 500) break;
  }
  return out;
}

function firstSentence(text: string, max = 170): string {
  const t = text.replace(/\s+/g, " ").trim();
  const m = t.match(/^(.{20,}?[.!?])(?:\s|$)/);
  const s = m ? m[1] : t;
  return s.length > max ? s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : s;
}

async function ghApi(path: string, accept = "application/vnd.github+json"): Promise<Response> {
  return fetch(`https://api.github.com${path}`, {
    headers: { ...ghHeaders(), Accept: accept },
    signal: AbortSignal.timeout(12000),
  });
}

async function main() {
  const projects = await prisma.project.findMany({
    where: { githubUrl: { contains: "github.com" } },
  });
  const now = new Date().toISOString();
  const report: string[] = [];

  for (const p of projects) {
    const m = p.githubUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/);
    if (!m) continue;
    const [, owner, repoRaw] = m;
    const repo = repoRaw.replace(/\.git$/, "");
    const apiBase = `/repos/${owner}/${repo}`;
    let metaError = "";
    let ogImage = "";
    let homepage = "";
    let repoDesc = "";
    let readmeText = "";

    try {
      const res = await ghApi(apiBase);
      if (res.ok) {
        const r = (await res.json()) as {
          description: string | null; homepage: string | null;
          topics: string[]; language: string | null; default_branch: string;
        };
        repoDesc = r.description ?? "";
        homepage = r.homepage ?? "";
      } else {
        metaError = `GitHub API ${res.status}`;
      }
    } catch (e) {
      metaError = e instanceof Error ? e.message : String(e);
    }

    // OG image from the repo's public HTML page (GitHub social preview)
    try {
      const meta = await fetchSiteMetadata(`https://github.com/${owner}/${repo}`);
      ogImage = meta.image || "";
    } catch {
      /* non-fatal */
    }

    // README for fuller description
    try {
      const res = await ghApi(`${apiBase}/readme`, "application/vnd.github.raw");
      if (res.ok) {
        const raw = await res.text();
        readmeText = firstParagraphs(mdToText(raw.slice(0, 60_000)), 1600);
      }
    } catch {
      /* non-fatal */
    }

    const thin = p.description.trim().length < 220;
    let description = p.description;
    if (thin || !description) {
      const parts: string[] = [];
      const base = repoDesc || readmeText.split(/\n{2,}/)[0] || "";
      if (base) parts.push(base.trim());
      const extra = readmeText && !readmeText.startsWith(base.slice(0, 40)) ? readmeText : "";
      if (extra) parts.push(extra);
      description = parts.join("\n\n").slice(0, 2400) || description;
    }
    // ensure repo description is included even if DB desc was long but generic
    if (repoDesc && !description.toLowerCase().includes(repoDesc.slice(0, 40).toLowerCase())) {
      description = `${repoDesc}\n\n${description}`.slice(0, 2400);
    }

    const tagline = p.tagline || firstSentence(description || repoDesc || p.title);
    const demoUrl = p.demoUrl || (homepage && /^https?:\/\//i.test(homepage) ? homepage : "");
    const image = ogImage || p.thumbnail || p.ogImage;

    await prisma.project.update({
      where: { id: p.id },
      data: {
        description,
        tagline: tagline.slice(0, 240),
        ...(demoUrl ? { demoUrl } : {}),
        ...(image ? { thumbnail: image, ogImage: p.ogImage || image } : {}),
        metaSourceUrl: p.githubUrl,
        metaFetchedAt: now,
        metaError,
      },
    });
    report.push(
      `${p.slug}: img=${ogImage ? "og" : "none"} demo=${demoUrl ? "set" : "-"} desc=${description.length}ch ${metaError ? "ERR:" + metaError : ""}`
    );
  }

  console.log(report.join("\n"));
  console.log(`\nGitHub projects enriched: ${projects.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
