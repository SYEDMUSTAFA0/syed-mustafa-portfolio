import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const SLUGS = [
  "urbanfit-real-fashion-your-way-mx60s0u80",
  "aiskinscan-ai-skin-analysis-dermatology-screening-mx60svcp10",
  "worksathi-free-online-pdf-document-tools-mx60str89",
  "digital-wedding-invitation-website-invitecraze-mx60srnn8",
  "wevanta-crm",
  "prakshify-led-light-repair-interior-lighting-in-gurugram-mx60sabb3",
  "saffron-house-modern-indian-fine-dining-mx60s46w2",
  "pizza-galleria-premium-pizza-in-sector-84-gurugram-mx60s26l1",
  "m3m-jewel-mg-road-sector-25-gurugram-mx60sk8x7",
  "cake-desire-premium-custom-cakes-celebration-cakes-mx60sizt6",
  "lyallpur-sweets-a-legacy-of-taste-since-1975-mx60si3w5",
];
(async () => {
  for (const [i, slug] of SLUGS.entries()) {
    const p = await prisma.project.findUnique({ where: { slug } });
    if (!p) {
      console.log("MISSING:", slug);
      continue;
    }
    await prisma.project.update({ where: { id: p.id }, data: { featured: true, order: i + 1 } });
    console.log("featured:", p.slug);
  }
})().finally(() => prisma.$disconnect());
