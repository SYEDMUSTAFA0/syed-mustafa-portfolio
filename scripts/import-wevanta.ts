// Bulk-import the Wevanta Infotech 3D website portfolio as DRAFT projects.
// Fetches OG metadata + screenshot fallback for thumbnails. Run: npx tsx scripts/import-wevanta.ts
import { PrismaClient } from "@prisma/client";
import { fetchSiteMetadata, withScreenshotFallback } from "../lib/import-meta";
import { slugify } from "../lib/utils";

const prisma = new PrismaClient();

const SITES: { title: string; url: string }[] = [
  { title: "Fashion & Clothing Website", url: "https://clothing.wevantainfotech.cloud/" },
  { title: "Pizza Galleria Website", url: "https://galleria.wevantainfotech.cloud/" },
  { title: "Restaurant Website", url: "https://resto.wevantainfotech.cloud/" },
  { title: "Prakshify", url: "https://prakshify.in/" },
  { title: "CRM Software", url: "https://crm.wevantainfotech.com/login?next=%2F" },
  { title: "Lyallpur Sweets Website", url: "https://lyallpur.wevantainfotech.cloud/" },
  { title: "Cake Website", url: "https://cake.wevantainfotech.cloud/" },
  { title: "Real Estate Website", url: "https://realestate.wevantainfotech.cloud/" },
  { title: "InviteCraze — Digital Invitations", url: "https://invitecraze.in/" },
  { title: "WorkSathi — Application & Task Management", url: "https://worksathi.com/" },
  { title: "AI Skin Scan", url: "https://aiskinscan.in/" },
];

async function main() {
  let created = 0;
  let skipped = 0;
  for (const site of SITES) {
    const exists = await prisma.project.findFirst({ where: { demoUrl: site.url } });
    if (exists) {
      console.log(`skip (exists): ${site.title}`);
      skipped++;
      continue;
    }
    let meta = null;
    let image = "";
    try {
      meta = await fetchSiteMetadata(site.url);
      const withShot = await withScreenshotFallback(meta, true);
      image = withShot.image;
    } catch (e) {
      console.log(`  metadata fetch failed for ${site.title}: ${(e as Error).message}`);
    }
    const desc = meta?.description ?? "";
    const title = meta?.title && meta.title.length < 80 ? meta.title : site.title;
    const project = await prisma.project.create({
      data: {
        slug: `${slugify(title) || "project"}-${Date.now().toString(36)}${created}`,
        title,
        tagline: desc.slice(0, 200),
        description: desc,
        category: "Web Application",
        clientName: "Wevanta Infotech",
        status: "DRAFT",
        featured: false,
        githubUrl: "",
        demoUrl: site.url,
        linkedinUrl: "",
        thumbnail: image,
        ogImage: image,
        technologies: JSON.stringify([]),
        marketingServices: JSON.stringify([]),
        caseStudy: "",
        completionStatus: "Draft",
        source: "website",
      },
    });
    console.log(`created draft: ${title} -> ${project.id}`);
    created++;
  }
  console.log(`\nDone: ${created} created, ${skipped} skipped.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
