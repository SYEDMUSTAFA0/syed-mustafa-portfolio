import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
(async () => {
  const drafts = await p.project.findMany({
    where: { status: "DRAFT" },
    select: { slug: true, demoUrl: true, attribution: true },
  });
  console.log("drafts:", drafts.length);
  const res = await p.project.updateMany({
    where: { status: "DRAFT" },
    data: { status: "PUBLISHED" },
  });
  console.log("published:", res.count);
  const counts = await p.project.groupBy({ by: ["status"], _count: true });
  console.log(counts);
  await p.$disconnect();
})();
