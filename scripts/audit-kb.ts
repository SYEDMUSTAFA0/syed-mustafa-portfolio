import { prisma } from "../lib/prisma";

async function main() {
  const chunks = await prisma.knowledgeChunk.findMany({
    select: { id: true, sourceType: true, sourceId: true, title: true, content: true, metadata: true, status: true, contentHash: true },
  });
  const byType: Record<string, number> = {};
  for (const c of chunks) byType[c.sourceType] = (byType[c.sourceType] || 0) + 1;
  console.log("total chunks:", chunks.length, byType);

  const hashes: Record<string, number> = {};
  let dups = 0;
  for (const c of chunks) {
    hashes[c.contentHash] = (hashes[c.contentHash] || 0) + 1;
    if (hashes[c.contentHash] === 2) dups++;
  }
  console.log("duplicate contentHashes:", dups);

  const projChunks = chunks.filter((c) => c.sourceType === "projects");
  const projIds = [...new Set(projChunks.map((c) => c.sourceId.split(":")[0]))];
  const projects = await prisma.project.findMany({
    where: { id: { in: projIds } },
    select: { id: true, status: true, slug: true },
  });
  const bad = projects.filter((p) => p.status !== "PUBLISHED");
  console.log("project chunks:", projChunks.length, "| unique projects:", projIds.length, "| non-published indexed:", bad.length, bad.map((p) => p.slug));

  const s = await prisma.setting.findUnique({ where: { key: "show_experience" } });
  console.log("show_experience =", s?.value, "| experience chunks =", chunks.filter((c) => c.sourceType === "experience").length);

  let badMeta = 0;
  for (const c of chunks) {
    try { JSON.parse(c.metadata); } catch { badMeta++; }
  }
  console.log("bad metadata rows:", badMeta);
  console.log("empty content rows:", chunks.filter((c) => !c.content.trim()).length);
  console.log("statuses:", chunks.reduce<Record<string, number>>((a, c) => ({ ...a, [c.status]: (a[c.status] || 0) + 1 }), {}));

  // cross-check doc counts vs CMS rows
  const [skills, edu, cert, ach, ind, mkt, exp, pubs] = await Promise.all([
    prisma.skill.count(), prisma.education.count(), prisma.certification.count(),
    prisma.achievement.count(), prisma.industry.count(), prisma.marketingService.count(),
    prisma.experience.count(), prisma.project.count({ where: { status: "PUBLISHED" } }),
  ]);
  console.log("CMS rows:", { skills, edu, cert, ach, ind, mkt, exp, pubs });
}

main().finally(() => process.exit(0));
