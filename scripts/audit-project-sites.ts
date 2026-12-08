// Audit every project URL: fetch OG metadata + visible content, dump JSON.
// Run: npx tsx scripts/audit-project-sites.ts
import { writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { fetchSiteMetadata, withScreenshotFallback } from "../lib/import-meta";

const prisma = new PrismaClient();

async function main() {
  const projects = await prisma.project.findMany({ orderBy: { order: "asc" } });
  const out: Record<string, unknown>[] = [];

  for (const p of projects) {
    const row: Record<string, unknown> = {
      slug: p.slug,
      title: p.title,
      status: p.status,
      demoUrl: p.demoUrl,
      githubUrl: p.githubUrl,
      linkedinUrl: p.linkedinUrl,
      dbThumbnail: p.thumbnail,
      dbOgImage: p.ogImage,
      dbDescription: p.description,
      dbCaseStudyLen: p.caseStudy.length,
      dbTech: p.technologies,
    };

    const url = p.demoUrl || "";
    if (/^https?:\/\//i.test(url)) {
      try {
        const meta = await fetchSiteMetadata(url);
        const shot = await withScreenshotFallback(meta, true);
        row.meta = {
          requestedUrl: meta.requestedUrl,
          finalUrl: meta.finalUrl,
          title: meta.title,
          description: meta.description,
          siteName: meta.siteName,
          image: meta.image,
          imageSource: meta.imageSource || (shot.image !== meta.image ? "screenshot" : ""),
          screenshotImage: shot.image !== meta.image ? shot.image : "",
          generator: meta.generator,
          techHints: meta.techHints,
          lang: meta.lang,
          warnings: meta.warnings,
          headings: meta.headings,
          paragraphs: meta.paragraphs,
        };
      } catch (e) {
        row.metaError = e instanceof Error ? e.message : String(e);
      }
    } else if (!url) {
      row.meta = "NO_DEMO_URL";
    }

    // GitHub repo metadata for github-sourced projects
    if (p.githubUrl && /github\.com/.test(p.githubUrl)) {
      try {
        const m = p.githubUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/);
        if (m) {
          const headers: Record<string, string> = {
            "User-Agent": "portfolio-audit",
            Accept: "application/vnd.github+json",
          };
          if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
          const res = await fetch(`https://api.github.com/repos/${m[1]}/${m[2]}`, { headers });
          if (res.ok) {
            const r = (await res.json()) as {
              description: string | null; homepage: string | null;
              topics: string[]; language: string | null; stargazers_count: number;
            };
            row.github = {
              description: r.description,
              homepage: r.homepage,
              topics: r.topics,
              language: r.language,
              stars: r.stargazers_count,
            };
          } else {
            row.github = { error: `HTTP ${res.status}` };
          }
        }
      } catch (e) {
        row.github = { error: e instanceof Error ? e.message : String(e) };
      }
    }

    out.push(row);
    console.log(`audited: ${p.slug}`);
  }

  writeFileSync("scripts/site-audit.json", JSON.stringify(out, null, 2));
  console.log(`\nWrote scripts/site-audit.json (${out.length} projects)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
