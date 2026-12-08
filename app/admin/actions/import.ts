"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { adminOrThrow, type ActionResult } from "./auth";
import { logActivity } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { slugify } from "@/lib/utils";
import {
  fetchSiteMetadata,
  withScreenshotFallback,
  UnsafeUrlError,
  FetchFailedError,
  type SiteMetadata,
} from "@/lib/import-meta";

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

function isLinkedInUrl(url: string): boolean {
  try {
    return /(^|\.)linkedin\.com$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

function isGitHubUrl(url: string): boolean {
  try {
    return /(^|\.)github\.com$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

export interface ImportPreview {
  ok: boolean;
  error?: string;
  url?: string;
  finalUrl?: string;
  title?: string;
  description?: string;
  image?: string;
  imageSource?: string;
  warnings?: string[];
}

// Fetch public metadata for a URL and return a preview (nothing is saved).
export async function previewImportAction(input: {
  url: string;
  screenshot?: boolean;
}): Promise<ImportPreview> {
  try {
    await adminOrThrow();
  } catch {
    return { ok: false, error: "Session expired. Please log in again." };
  }
  const url = (input?.url ?? "").trim();
  if (!url) return { ok: false, error: "Enter a URL first." };
  if (!rateLimit(`import-preview:${url.toLowerCase()}`, 10, 10 * 60_000)) {
    return { ok: false, error: "Too many lookups for this URL. Try again later." };
  }
  try {
    let meta: SiteMetadata = await fetchSiteMetadata(url);
    if (input?.screenshot) meta = await withScreenshotFallback(meta, true);
    return {
      ok: true,
      url: meta.requestedUrl,
      finalUrl: meta.finalUrl,
      title: meta.title,
      description: meta.description,
      image: meta.image,
      imageSource: meta.imageSource,
      warnings: meta.warnings,
    };
  } catch (e) {
    if (e instanceof UnsafeUrlError) return { ok: false, error: e.message };
    if (e instanceof FetchFailedError) return { ok: false, error: e.message };
    return { ok: false, error: "Import preview failed." };
  }
}

// Save an (edited) imported project as a draft.
export async function importProjectFromUrlAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const title = str(formData, "title");
    if (!title) return { ok: false, error: "Title is required." };

    const sourceUrl = str(formData, "sourceUrl");
    const demoUrl = str(formData, "demoUrl");
    const githubUrl = str(formData, "githubUrl");
    const linkedinUrl = str(formData, "linkedinUrl");
    for (const [label, url] of [
      ["Source URL", sourceUrl],
      ["Demo URL", demoUrl],
      ["GitHub URL", githubUrl],
      ["LinkedIn URL", linkedinUrl],
    ] as const) {
      if (url && !/^https?:\/\//i.test(url)) {
        return { ok: false, error: `${label} must be a valid URL.` };
      }
    }

    const technologies = str(formData, "technologies")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const marketingServices = str(formData, "marketingServices")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    // Decide where the fetched URL belongs.
    const linkedin = linkedinUrl || (sourceUrl && isLinkedInUrl(sourceUrl) ? sourceUrl : "");
    const github = githubUrl || (sourceUrl && isGitHubUrl(sourceUrl) ? sourceUrl : "");
    const demo =
      demoUrl ||
      (sourceUrl && !isLinkedInUrl(sourceUrl) && !isGitHubUrl(sourceUrl) ? sourceUrl : "");

    const created = await prisma.project.create({
      data: {
        slug: `${slugify(title) || "project"}-${Date.now().toString(36)}`,
        title,
        tagline: str(formData, "tagline"),
        description: str(formData, "description"),
        category: str(formData, "category") || "Web Application",
        industry: str(formData, "industry"),
        clientName: str(formData, "clientName"),
        status: "DRAFT",
        featured: false,
        year: str(formData, "year"),
        role: str(formData, "role"),
        githubUrl: github,
        demoUrl: demo,
        linkedinUrl: linkedin,
        thumbnail: str(formData, "thumbnail"),
        ogImage: str(formData, "ogImage"),
        technologies: JSON.stringify(technologies),
        marketingServices: JSON.stringify(marketingServices),
        caseStudy: str(formData, "notes"),
        completionStatus: "Draft",
        source: linkedin ? "linkedin" : sourceUrl ? "website" : "manual",
      },
    });
    await logActivity(admin.id, "url_import", "project", created.id, title);
    refresh();
    return {
      ok: true,
      message: `"${title}" saved as a draft. Review and publish it in Projects.`,
    };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return { ok: false, error: "Session expired." };
    }
    return { ok: false, error: "Import failed." };
  }
}

// ---------- Project metadata refresh ----------

export interface ProjectMetaPreview {
  ok: boolean;
  error?: string;
  url?: string;
  finalUrl?: string;
  title?: string;
  description?: string;
  siteName?: string;
  image?: string;
  imageSource?: string;
  techHints?: string[];
  warnings?: string[];
}

// Fetch OG metadata for an existing project's URL — preview only, nothing saved.
export async function fetchProjectMetadataAction(
  projectId: string
): Promise<ProjectMetaPreview> {
  try {
    await adminOrThrow();
  } catch {
    return { ok: false, error: "Session expired. Please log in again." };
  }
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return { ok: false, error: "Project not found." };
  const url = project.demoUrl || project.metaSourceUrl || "";
  if (!/^https?:\/\//i.test(url)) {
    return { ok: false, error: "This project has no http(s) URL to fetch metadata from." };
  }
  if (!rateLimit(`project-meta:${projectId}`, 8, 10 * 60_000)) {
    return { ok: false, error: "Too many fetches — try again in a few minutes." };
  }
  try {
    let meta = await fetchSiteMetadata(url);
    meta = await withScreenshotFallback(meta, true);
    return {
      ok: true,
      url: meta.requestedUrl,
      finalUrl: meta.finalUrl,
      title: meta.title,
      description: meta.description,
      siteName: meta.siteName,
      image: meta.image,
      imageSource: meta.imageSource,
      techHints: meta.techHints,
      warnings: meta.warnings,
    };
  } catch (e) {
    if (e instanceof UnsafeUrlError) return { ok: false, error: e.message };
    if (e instanceof FetchFailedError) return { ok: false, error: e.message };
    return { ok: false, error: "Metadata fetch failed." };
  }
}

// Apply fetched metadata to the project. mode "empty" only fills blank fields;
// mode "overwrite" also replaces curated fields. Manual edits are never touched
// unless overwrite is explicitly chosen.
export async function applyProjectMetadataAction(input: {
  projectId: string;
  mode: "empty" | "overwrite";
}): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const project = await prisma.project.findUnique({ where: { id: input.projectId } });
    if (!project) return { ok: false, error: "Project not found." };
    const url = project.demoUrl || project.metaSourceUrl || "";
    if (!/^https?:\/\//i.test(url)) {
      return { ok: false, error: "No fetchable URL on this project." };
    }

    let meta: SiteMetadata;
    try {
      meta = await withScreenshotFallback(await fetchSiteMetadata(url), true);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Fetch failed.";
      await prisma.project.update({
        where: { id: project.id },
        data: { metaError: msg, metaFetchedAt: new Date().toISOString(), metaSourceUrl: url },
      });
      return { ok: false, error: `Fetch failed: ${msg}` };
    }

    const overwrite = input.mode === "overwrite";
    const image = meta.image || "";
    const existingTech = new Set(
      (() => {
        try {
          const v = JSON.parse(project.technologies);
          return Array.isArray(v) ? v.map(String) : [];
        } catch {
          return [];
        }
      })()
    );
    const mergedTech = [...existingTech, ...meta.techHints.filter((t) => !existingTech.has(t))];

    const data: Prisma.ProjectUpdateInput = {
      metaSourceUrl: url,
      metaFetchedAt: new Date().toISOString(),
      metaError: "",
      technologies: JSON.stringify(mergedTech),
    };
    if (image && (overwrite || !project.thumbnail)) data.thumbnail = image;
    if (image && (overwrite || !project.ogImage)) data.ogImage = image;
    if (meta.description && (overwrite || !project.tagline)) {
      data.tagline = meta.description.slice(0, 300);
    }
    if (meta.title && overwrite && meta.title !== project.title) {
      data.title = meta.title.slice(0, 200);
    }

    await prisma.project.update({ where: { id: project.id }, data });
    await logActivity(admin.id, "meta_refresh", "project", project.id, `${input.mode}:${url}`);
    refresh();
    return {
      ok: true,
      message:
        input.mode === "overwrite"
          ? "Metadata applied (overwrote curated fields)."
          : "Metadata applied to empty fields only — manual edits preserved.",
    };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return { ok: false, error: "Session expired." };
    }
    return { ok: false, error: "Could not apply metadata." };
  }
}

// ---------- Bulk import (JSON / CSV) ----------

interface BulkRow {
  title: string;
  description?: string;
  tagline?: string;
  url?: string;
  demoUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  industry?: string;
  clientName?: string;
  category?: string;
  year?: string;
  role?: string;
  technologies?: string[] | string;
  marketingServices?: string[] | string;
  notes?: string;
}

function asArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean);
  if (typeof v === "string") {
    return v.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function parseJsonBulk(text: string): BulkRow[] {
  const data = JSON.parse(text);
  const arr = Array.isArray(data) ? data : data?.projects;
  if (!Array.isArray(arr)) throw new Error("JSON must be an array or { \"projects\": [...] }.");
  return arr.map((r: Record<string, unknown>) => ({
    title: String(r.title ?? r.name ?? "").trim(),
    description: r.description ? String(r.description) : undefined,
    tagline: r.tagline ? String(r.tagline) : undefined,
    url: r.url ? String(r.url) : r.link ? String(r.link) : r.website ? String(r.website) : undefined,
    demoUrl: r.demoUrl ? String(r.demoUrl) : undefined,
    githubUrl: r.githubUrl ? String(r.githubUrl) : undefined,
    linkedinUrl: r.linkedinUrl ? String(r.linkedinUrl) : undefined,
    industry: r.industry ? String(r.industry) : undefined,
    clientName: r.clientName ? String(r.clientName) : undefined,
    category: r.category ? String(r.category) : undefined,
    year: r.year ? String(r.year) : undefined,
    role: r.role ? String(r.role) : undefined,
    technologies: r.technologies as string[] | string | undefined,
    marketingServices: r.marketingServices as string[] | string | undefined,
    notes: r.notes ? String(r.notes) : r.caseStudy ? String(r.caseStudy) : undefined,
  }));
}

// Minimal CSV parser supporting quoted fields, commas and newlines.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  return rows;
}

const CSV_KEYS: Record<string, keyof BulkRow> = {
  title: "title", name: "title", project: "title", projectname: "title",
  description: "description", desc: "description", summary: "description",
  tagline: "tagline",
  url: "url", link: "url", website: "url", site: "url", demo: "demoUrl", demourl: "demoUrl", liveurl: "demoUrl",
  github: "githubUrl", githuburl: "githubUrl",
  linkedin: "linkedinUrl", linkedinurl: "linkedinUrl",
  industry: "industry", client: "clientName", clientname: "clientName",
  category: "category", year: "year", role: "role",
  technologies: "technologies", tech: "technologies", techstack: "technologies",
  marketingservices: "marketingServices", services: "marketingServices",
  notes: "notes", casestudy: "notes",
};

function parseCsvBulk(text: string): BulkRow[] {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error("CSV needs a header row and at least one project row.");
  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, ""));
  const keys = header.map((h) => CSV_KEYS[h]);
  if (!keys.includes("title")) throw new Error("CSV must have a title/name column.");
  return rows.slice(1).map((cells) => {
    const r: Record<string, string> = {};
    keys.forEach((k, i) => {
      if (k && cells[i] !== undefined) r[k] = cells[i].trim();
    });
    return {
      title: r.title ?? "",
      description: r.description,
      tagline: r.tagline,
      url: r.url || r.demoUrl,
      demoUrl: r.demoUrl,
      githubUrl: r.githubUrl,
      linkedinUrl: r.linkedinUrl,
      industry: r.industry,
      clientName: r.clientName,
      category: r.category,
      year: r.year,
      role: r.role,
      technologies: r.technologies,
      marketingServices: r.marketingServices,
      notes: r.notes,
    } as BulkRow;
  });
}

export interface BulkImportResult {
  ok: boolean;
  error?: string;
  created?: number;
  skipped?: number;
  failed?: { title: string; error: string }[];
  drafts?: { id: string; title: string }[];
}

export async function bulkImportAction(input: {
  text: string;
  filename?: string;
}): Promise<BulkImportResult> {
  try {
    const admin = await adminOrThrow();
    const text = (input?.text ?? "").trim();
    if (!text) return { ok: false, error: "Paste JSON/CSV content or upload a file." };
    if (text.length > 2_000_000) return { ok: false, error: "File too large (max ~2MB)." };

    let rows: BulkRow[];
    const looksJson = text.startsWith("[") || text.startsWith("{");
    try {
      rows = looksJson ? parseJsonBulk(text) : parseCsvBulk(text);
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Could not parse the file." };
    }
    if (!rows.length) return { ok: false, error: "No project rows found." };
    if (rows.length > 50) return { ok: false, error: "Maximum 50 projects per bulk import." };

    let created = 0;
    let skipped = 0;
    const failed: { title: string; error: string }[] = [];
    const drafts: { id: string; title: string }[] = [];

    // Concurrency-limited metadata fetching (3 at a time).
    const queue = [...rows];
    async function worker() {
      for (;;) {
        const row = queue.shift();
        if (!row) return;
        const label = row.title || row.url || "(untitled)";
        try {
          if (!row.title && !row.url) {
            skipped++;
            continue;
          }
          // Fetch OG metadata when a URL is present and fields are missing.
          let meta: SiteMetadata | null = null;
          const fetchUrl = row.url || row.demoUrl;
          if (fetchUrl && (!row.description || !row.title)) {
            try {
              meta = await fetchSiteMetadata(fetchUrl);
            } catch {
              meta = null; // non-fatal: keep row data
            }
          }
          const title = row.title || meta?.title || "";
          if (!title) {
            failed.push({ title: label, error: "No title and no metadata could be fetched." });
            continue;
          }
          const dup = await prisma.project.findFirst({
            where: { OR: [{ slug: slugify(title) }, { demoUrl: fetchUrl || "" }, { linkedinUrl: row.linkedinUrl || "" }] },
          });
          if (dup) {
            skipped++;
            continue;
          }
          const sourceUrl = fetchUrl || "";
          const linkedin = row.linkedinUrl || (sourceUrl && isLinkedInUrl(sourceUrl) ? sourceUrl : "");
          const github = row.githubUrl || (sourceUrl && isGitHubUrl(sourceUrl) ? sourceUrl : "");
          const demo =
            row.demoUrl ||
            (sourceUrl && !isLinkedInUrl(sourceUrl) && !isGitHubUrl(sourceUrl) ? sourceUrl : "");
          const image = meta?.image ?? "";
          const createdProject = await prisma.project.create({
            data: {
              slug: `${slugify(title) || "project"}-${Date.now().toString(36)}${created}`,
              title,
              tagline: row.tagline || meta?.description?.slice(0, 200) || "",
              description: row.description || meta?.description || "",
              category: row.category || "Web Application",
              industry: row.industry ?? "",
              clientName: row.clientName ?? "",
              status: "DRAFT",
              featured: false,
              year: row.year ?? "",
              role: row.role ?? "",
              githubUrl: github,
              demoUrl: demo,
              linkedinUrl: linkedin,
              thumbnail: image,
              ogImage: image,
              technologies: JSON.stringify(asArray(row.technologies)),
              marketingServices: JSON.stringify(asArray(row.marketingServices)),
              caseStudy: row.notes ?? "",
              completionStatus: "Draft",
              source: linkedin ? "linkedin" : sourceUrl ? "website" : "manual",
            },
          });
          created++;
          drafts.push({ id: createdProject.id, title });
        } catch (e) {
          failed.push({
            title: label,
            error: e instanceof Error ? e.message.slice(0, 160) : "Import failed.",
          });
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);

    await logActivity(admin.id, "bulk_import", "project", "", `${created} drafts`);
    refresh();
    return {
      ok: true,
      created,
      skipped,
      failed,
      drafts,
      error: created === 0 && failed.length > 0 ? "Nothing could be imported — see errors below." : undefined,
    };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return { ok: false, error: "Session expired." };
    }
    return { ok: false, error: "Bulk import failed." };
  }
}
