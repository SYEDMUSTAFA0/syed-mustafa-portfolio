import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
(async () => {
  const all = await p.project.findMany({
    select: {
      slug: true, title: true, status: true, thumbnail: true, ogImage: true,
      demoUrl: true, attribution: true, description: true, features: true,
      metaError: true, source: true,
    },
    orderBy: { order: "asc" },
  });
  console.log("TOTAL", all.length);
  const by: Record<string, number> = {};
  for (const x of all) by[x.status] = (by[x.status] || 0) + 1;
  console.log("STATUS", by);
  for (const x of all) {
    console.log(
      x.status.padEnd(9),
      x.slug.padEnd(30),
      ("attr=" + x.attribution).padEnd(18),
      "thumb=" + (!!x.thumbnail || !!x.ogImage),
      "feat=" + (x.features !== "[]"),
      "desc=" + x.description.length,
      "url=" + (!!x.demoUrl),
      x.metaError ? "ERR:" + x.metaError.slice(0, 60) : ""
    );
  }
  await p.$disconnect();
})();
