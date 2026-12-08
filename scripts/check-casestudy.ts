import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
(async () => {
  const all = await p.project.findMany({
    select: { slug: true, status: true, caseStudy: true },
    orderBy: { order: "asc" },
  });
  const withCs = all.filter((x) => x.caseStudy.trim().length > 0);
  console.log("TOTAL", all.length, "| WITH_CASESTUDY", withCs.length);
  for (const x of all) {
    console.log(
      (x.caseStudy.trim() ? "HAS " : "---- ") +
        x.status.padEnd(9) +
        x.slug +
        (x.caseStudy.trim() ? ` (${x.caseStudy.length} chars)` : "")
    );
  }
  await p.$disconnect();
})();
