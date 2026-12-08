import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
(async () => {
  const rs = await prisma.project.findMany({
    where: { AND: [{ demoUrl: "" }, { githubUrl: "" }, { linkedinUrl: "" }] },
  });
  for (const r of rs) {
    await prisma.project.update({
      where: { id: r.id },
      data: {
        metaError: "No public project URL on record — thumbnail and metadata unavailable",
        metaFetchedAt: new Date().toISOString(),
        metaSourceUrl: "",
      },
    });
    console.log("flagged:", r.slug);
  }
  const counts = await prisma.project.groupBy({ by: ["status"], _count: true });
  console.log(counts);
  const missing = await prisma.project.count({
    where: { OR: [{ thumbnail: "" }, { ogImage: "" }] },
  });
  console.log("missing thumb/og:", missing);
})().finally(() => prisma.$disconnect());
