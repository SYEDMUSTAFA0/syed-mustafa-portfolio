import { PrismaClient } from "@prisma/client";
import { parseJsonArray } from "../lib/utils";

const p = new PrismaClient();

function attributionLine(a: string, client?: string): string {
  switch (a) {
    case "client":
      return `This is a client website${client ? ` built for ${client}` : ""} — see the live site for the full scope of work.`;
    case "contributed":
      return "Syed Mustafa contributed to this project — see the live site and repository for full details.";
    case "reference":
      return "Listed as a project reference — the exact contribution is to be confirmed before public attribution.";
    default:
      return "Designed and developed end-to-end by Syed Mustafa.";
  }
}

function buildCaseStudy(pr: {
  title: string;
  description: string;
  tagline: string;
  features: string;
  technologies: string;
  industry: string;
  category: string;
  role: string;
  clientName: string;
  attribution: string;
  demoUrl: string;
}): string {
  const parts: string[] = [];
  const desc = pr.description.trim();
  const tagline = pr.tagline.trim();

  // Overview
  parts.push(`### Overview\n\n${pr.title}${tagline ? ` — ${tagline}` : ""}.${desc ? ` ${desc}` : ""}`);

  // What it does / scope
  const feats = parseJsonArray(pr.features);
  const techs = parseJsonArray(pr.technologies);
  const bullets: string[] = [];
  if (feats.length) {
    bullets.push("### Key Features & Functionality");
    bullets.push(feats.map((f) => `- ${f}`).join("\n"));
  }
  const meta: string[] = [];
  if (pr.industry || pr.category) meta.push(`Industry: ${pr.industry || pr.category}`);
  if (pr.role) meta.push(`Role: ${pr.role}`);
  if (techs.length) meta.push(`Stack: ${techs.join(", ")}`);
  if (pr.demoUrl) meta.push(`Live: ${pr.demoUrl}`);
  if (meta.length) {
    bullets.push("### Project Details\n\n" + meta.map((m) => `- ${m}`).join("\n"));
  }
  parts.push(bullets.join("\n\n"));

  // Approach / attribution
  parts.push(`### Approach & Attribution\n\n${attributionLine(pr.attribution, pr.clientName)}`);

  return parts.join("\n\n");
}

(async () => {
  const projects = await p.project.findMany();
  let updated = 0;
  for (const pr of projects) {
    if (pr.caseStudy.trim()) continue;
    const cs = buildCaseStudy({
      title: pr.title,
      description: pr.description,
      tagline: pr.tagline,
      features: pr.features,
      technologies: pr.technologies,
      industry: pr.industry,
      category: pr.category,
      role: pr.role,
      clientName: pr.clientName,
      attribution: pr.attribution,
      demoUrl: pr.demoUrl,
    });
    await p.project.update({ where: { id: pr.id }, data: { caseStudy: cs } });
    updated++;
    console.log("wrote", pr.slug, `(${cs.length} chars)`);
  }
  console.log("DONE updated=" + updated);
  await p.$disconnect();
})();
