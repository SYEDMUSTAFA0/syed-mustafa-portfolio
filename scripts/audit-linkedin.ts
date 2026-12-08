// Audit the 27 LinkedIn project URLs: OG metadata + visible content.
// Run: npx tsx scripts/audit-linkedin.ts
import { writeFileSync } from "node:fs";
import { fetchSiteMetadata, withScreenshotFallback } from "../lib/import-meta";

export const LINKEDIN_URLS = [
  "https://synergostech.com/",
  "http://neerguard.com/",
  "http://aainafurniture.in/",
  "https://www.fundsindia.com/",
  "https://www.idfcfirst.bank.in/",
  "https://capifund.us/",
  "https://www.creditaccess.com/",
  "https://www.vridhihomefinance.com/",
  "https://holidayscenter.com/",
  "https://www.burhantrips.com.kw/",
  "https://thegrafx.com/work/tripglobo/",
  "https://www.travelomatix.com/",
  "https://travrun.com/",
  "https://thunderdomebillards.com/",
  "https://attivilife.com/",
  "https://www.clubinvictus.com/",
  "https://emergefitness.in/",
  "https://grabmygym.com/",
  "https://www.technogym.com/",
  "https://holysainthigh.in/",
  "https://thebangaloreschool.in/",
  "https://ambitusworldschool.com/",
  "https://eisbangalore.edu.in/",
  "https://nexva.in/",
  "https://www.getmycollege.com/",
  "https://ncet.co.in/",
];

async function main() {
  const out: Record<string, unknown>[] = [];
  for (const url of LINKEDIN_URLS) {
    const row: Record<string, unknown> = { url };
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
      row.error = e instanceof Error ? e.message : String(e);
    }
    out.push(row);
    console.log(`done: ${url}`);
  }
  writeFileSync("scripts/linkedin-audit.json", JSON.stringify(out, null, 2));
  console.log(`\nWrote scripts/linkedin-audit.json (${out.length} urls)`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
