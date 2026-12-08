import { prisma } from "@/lib/prisma";
import { embedBatch } from "@/lib/ai/embed";
import { chatProvider } from "@/lib/ai/config";
import { chunkText, hashContent } from "./chunk";
import { parseJsonArray } from "@/lib/utils";
import {
  getSettings,
  getSkills,
  getExperience,
  getEducation,
  getCertifications,
  getAchievements,
  getIndustries,
  getMarketingServices,
  getPublishedProjects,
} from "@/lib/data";

export interface KnowledgeDoc {
  sourceType: string;
  sourceId: string;
  category: string;
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

async function collectDocuments(): Promise<KnowledgeDoc[]> {
  const docs: KnowledgeDoc[] = [];
  const settings = await getSettings();
  const showExperience = settings.show_experience === "true";

  const [skills, experience, education, certifications, achievements, industries, marketing, projects] =
    await Promise.all([
      getSkills(),
      showExperience ? getExperience() : Promise.resolve([]),
      getEducation(),
      getCertifications(),
      getAchievements(),
      getIndustries(),
      getMarketingServices(),
      getPublishedProjects(),
    ]);

  // ---- Professional profile / biography ----
  const profileParts = [
    `Name: ${settings.site_name || "Syed Mustafa"}`,
    settings.tagline ? `Tagline: ${settings.tagline}` : "",
    settings.hero_subtitle ? `Summary: ${settings.hero_subtitle}` : "",
    settings.about ? `About: ${settings.about}` : "",
    settings.location ? `Location: ${settings.location}` : "",
    settings.email ? `Public contact email: ${settings.email}` : "",
    settings.phone ? `Public phone: ${settings.phone}` : "",
    settings.github_url ? `GitHub: ${settings.github_url}` : "",
    settings.linkedin_url ? `LinkedIn: ${settings.linkedin_url}` : "",
    settings.resume_url ? `Resume: ${settings.resume_url}` : "",
  ].filter(Boolean);
  if (profileParts.length) {
    docs.push({
      sourceType: "settings",
      sourceId: "profile",
      category: "profile",
      title: "Professional profile",
      content: profileParts.join("\n"),
      metadata: { visibility: "public" },
    });
  }
  if (settings.seo_description) {
    docs.push({
      sourceType: "settings",
      sourceId: "description",
      category: "profile",
      title: "Professional description",
      content: settings.seo_description,
      metadata: { visibility: "public" },
    });
  }

  // ---- Skills grouped by category ----
  const byCat = new Map<string, string[]>();
  for (const s of skills) {
    const list = byCat.get(s.category) ?? [];
    list.push(s.name);
    byCat.set(s.category, list);
  }
  for (const [category, names] of byCat) {
    docs.push({
      sourceType: "skills",
      sourceId: `skills:${category}`,
      category: "skills",
      title: `Skills — ${category}`,
      content: `${settings.site_name || "The developer"} skills in ${category}: ${names.join(", ")}.`,
      metadata: { visibility: "public", skills: names },
    });
  }

  // ---- Experience (only when publicly enabled) ----
  for (const e of experience) {
    docs.push({
      sourceType: "experience",
      sourceId: e.id,
      category: "experience",
      title: `${e.role} at ${e.company}`,
      content: [
        `Role: ${e.role}`,
        `Company: ${e.company}`,
        `Period: ${e.startDate}${e.endDate ? ` – ${e.endDate}` : e.current ? " – Present" : ""}`,
        e.location ? `Location: ${e.location}` : "",
        e.description,
        parseJsonArray(e.technologies).length
          ? `Technologies: ${parseJsonArray(e.technologies).join(", ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
      metadata: { visibility: "public" },
    });
  }

  // ---- Education ----
  for (const e of education) {
    docs.push({
      sourceType: "education",
      sourceId: e.id,
      category: "education",
      title: e.degree,
      content: [
        `Degree: ${e.degree}`,
        e.institution ? `Institution: ${e.institution}` : "",
        e.period ? `Period: ${e.period}` : "",
        e.description,
      ]
        .filter(Boolean)
        .join("\n"),
      metadata: { visibility: "public" },
    });
  }

  // ---- Certifications & achievements ----
  for (const c of certifications) {
    docs.push({
      sourceType: "certifications",
      sourceId: c.id,
      category: "certifications",
      title: c.title,
      content: [`Certification: ${c.title}`, c.issuer ? `Issuer: ${c.issuer}` : "", c.year ? `Year: ${c.year}` : ""]
        .filter(Boolean)
        .join("\n"),
      metadata: { visibility: "public" },
    });
  }
  for (const a of achievements) {
    docs.push({
      sourceType: "achievements",
      sourceId: a.id,
      category: "achievements",
      title: a.title,
      content: [a.title, a.description].filter(Boolean).join(" — "),
      metadata: { visibility: "public" },
    });
  }

  // ---- Industries ----
  for (const i of industries) {
    docs.push({
      sourceType: "industries",
      sourceId: i.id,
      category: "industries",
      title: `Industry: ${i.name}`,
      content: [`Industry: ${i.name}`, i.description].filter(Boolean).join("\n"),
      metadata: { visibility: "public", slug: i.slug },
    });
  }

  // ---- Marketing / digital growth services ----
  const mktByCat = new Map<string, string[]>();
  for (const m of marketing) {
    const list = mktByCat.get(m.category) ?? [];
    list.push(m.description ? `${m.name}: ${m.description}` : m.name);
    mktByCat.set(m.category, list);
  }
  for (const [category, items] of mktByCat) {
    docs.push({
      sourceType: "marketing",
      sourceId: `marketing:${category}`,
      category: "marketing",
      title: `Digital marketing — ${category}`,
      content: `${settings.site_name || "The consultant"} offers ${category} services: ${items.join("; ")}.`,
      metadata: { visibility: "public" },
    });
  }

  // ---- Published projects ----
  for (const p of projects) {
    const tech = parseJsonArray(p.technologies);
    const url = `${SITE_URL}/projects/${p.slug}`;
    docs.push({
      sourceType: "projects",
      sourceId: p.id,
      category: "projects",
      title: p.title,
      content: [
        `Project: ${p.title}`,
        p.tagline ? `Tagline: ${p.tagline}` : "",
        p.description ? `Description: ${p.description}` : "",
        p.category ? `Category: ${p.category}` : "",
        p.industry ? `Industry: ${p.industry}` : "",
        p.year ? `Year: ${p.year}` : "",
        p.role ? `Role: ${p.role}` : "",
        p.clientName ? `Client: ${p.clientName}` : "",
        tech.length ? `Technologies: ${tech.join(", ")}` : "",
        p.completionStatus ? `Status: ${p.completionStatus}` : "",
        `Project page: ${url}`,
        p.demoUrl ? `Live demo: ${p.demoUrl}` : "",
        p.githubUrl ? `GitHub: ${p.githubUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      metadata: {
        visibility: "public",
        slug: p.slug,
        url,
        demoUrl: p.demoUrl,
        githubUrl: p.githubUrl,
      },
    });
    if (p.caseStudy && p.caseStudy.trim()) {
      docs.push({
        sourceType: "projects",
        sourceId: `${p.id}:casestudy`,
        category: "projects",
        title: `${p.title} — case study`,
        content: `Project: ${p.title}\n${p.caseStudy}`,
        metadata: { visibility: "public", slug: p.slug, url, kind: "casestudy" },
      });
    }
  }

  return docs;
}

export interface IngestResult {
  documents: number;
  chunks: number;
  embedded: number;
  removed: number;
  errors: string[];
}

// Rebuilds knowledge chunks for all CMS-managed sources.
// Custom docs (sourceType "custom") are managed separately via admin CRUD.
export async function ingestKnowledge(): Promise<IngestResult> {
  if (!chatProvider()) throw new Error("NO_AI_PROVIDER");

  const docs = await collectDocuments();
  const result: IngestResult = { documents: docs.length, chunks: 0, embedded: 0, removed: 0, errors: [] };

  // Group docs by (sourceType, sourceId) and replace each group's chunks.
  const groups = new Map<string, KnowledgeDoc[]>();
  for (const d of docs) {
    const key = `${d.sourceType}${d.sourceId}`;
    const list = groups.get(key) ?? [];
    list.push(d);
    groups.set(key, list);
  }

  const managedTypes = ["settings", "skills", "experience", "education", "certifications", "achievements", "industries", "marketing", "projects"];

  for (const [key, groupDocs] of groups) {
    const first = groupDocs[0];
    try {
      await prisma.knowledgeChunk.deleteMany({
        where: { sourceType: first.sourceType, sourceId: first.sourceId },
      });
      result.removed += 0; // count tracked below via created

      const pending: { doc: KnowledgeDoc; chunk: { index: number; content: string } }[] = [];
      for (const doc of groupDocs) {
        for (const chunk of chunkText(doc.content)) {
          pending.push({ doc, chunk });
        }
      }
      if (!pending.length) continue;

      const embeddings = await embedBatch(pending.map((p) => `${p.doc.title}\n${p.chunk.content}`));
      await prisma.knowledgeChunk.createMany({
        data: pending.map((p, i) => ({
          sourceType: p.doc.sourceType,
          sourceId: p.doc.sourceId,
          category: p.doc.category,
          title: p.doc.title,
          content: p.chunk.content,
          embedding: embeddings[i],
          metadata: JSON.stringify(p.doc.metadata ?? {}),
          contentHash: hashContent(`${p.doc.sourceType}|${p.doc.sourceId}|${p.chunk.index}|${p.chunk.content}`),
        })),
      });
      result.chunks += pending.length;
      result.embedded += pending.length;
    } catch (e) {
      result.errors.push(`${key}: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // Remove chunks for managed sources that no longer exist (deleted CMS rows).
  const liveKeys = new Set(docs.map((d) => `${d.sourceType}${d.sourceId}`));
  const existing = await prisma.knowledgeChunk.findMany({
    where: { sourceType: { in: managedTypes }, status: "ACTIVE" },
    select: { id: true, sourceType: true, sourceId: true },
  });
  const staleIds = existing
    .filter((c) => !liveKeys.has(`${c.sourceType}${c.sourceId}`))
    .map((c) => c.id);
  if (staleIds.length) {
    await prisma.knowledgeChunk.deleteMany({ where: { id: { in: staleIds } } });
    result.removed = staleIds.length;
  }

  // Ensure at least the profile doc exists even if settings are sparse.
  if (!docs.some((d) => d.sourceType === "settings")) {
    result.errors.push("warning: no profile settings found — assistant identity may be thin");
  }

  return result;
}
