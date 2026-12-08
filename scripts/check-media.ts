import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
(async () => {
  const all = await p.project.findMany({
    where: { status: "PUBLISHED" },
    select: {
      slug: true, thumbnail: true, ogImage: true, demoUrl: true,
      githubUrl: true, description: true, images: { select: { url: true }, take: 1 },
    },
    orderBy: { slug: "asc" },
  });
  for (const x of all) {
    const media = x.thumbnail || x.ogImage || x.images[0]?.url || "";
    console.log(
      x.slug.slice(0, 45).padEnd(46),
      "media=" + (media ? media.slice(0, 90) : "NONE")
    );
  }
  await p.$disconnect();
})();
