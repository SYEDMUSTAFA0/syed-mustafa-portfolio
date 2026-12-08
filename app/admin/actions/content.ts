"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { adminOrThrow, type ActionResult } from "./auth";
import { logActivity } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const PUBLIC = "/";
function refresh() {
  revalidatePath(PUBLIC);
  revalidatePath("/admin", "layout");
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

// ================= PROJECTS =================

export async function saveProjectAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const id = str(formData, "id");
    const title = str(formData, "title");
    if (!title) return { ok: false, error: "Title is required." };

    const slugInput = str(formData, "slug") || slugify(title);
    const slug = slugify(slugInput) || `project-${Date.now()}`;

    const githubUrl = str(formData, "githubUrl");
    const demoUrl = str(formData, "demoUrl");
    const linkedinUrl = str(formData, "linkedinUrl");
    for (const [label, url] of [["GitHub URL", githubUrl], ["Demo URL", demoUrl], ["LinkedIn URL", linkedinUrl]] as const) {
      if (url && !/^https?:\/\//i.test(url)) {
        return { ok: false, error: `${label} must start with http:// or https://` };
      }
    }

    let technologies: string[] = [];
    try {
      const raw = str(formData, "technologies");
      technologies = raw
        ? raw.split(",").map((s) => s.trim()).filter(Boolean)
        : JSON.parse(str(formData, "technologiesJson") || "[]");
    } catch {
      return { ok: false, error: "Technologies must be a comma-separated list or valid JSON." };
    }

    let features: string[] = [];
    try {
      const raw = str(formData, "features");
      features = raw
        ? raw.split("\n").map((s) => s.trim()).filter(Boolean)
        : JSON.parse(str(formData, "featuresJson") || "[]");
    } catch {
      return { ok: false, error: "Features must be one per line or valid JSON." };
    }

    // gallery images: JSON array [{url,caption}]
    let images: { url: string; caption: string; order: number }[] = [];
    try {
      images = JSON.parse(str(formData, "imagesJson") || "[]")
        .filter((i: { url?: string }) => i?.url)
        .map((i: { url: string; caption?: string }, idx: number) => ({
          url: i.url,
          caption: i.caption ?? "",
          order: idx,
        }));
    } catch {
      return { ok: false, error: "Gallery images payload is invalid." };
    }

    const data = {
      slug,
      title,
      tagline: str(formData, "tagline"),
      description: str(formData, "description"),
      category: str(formData, "category") || "Web Application",
      status: str(formData, "status") || "DRAFT",
      featured: formData.get("featured") === "on",
      order: Number(str(formData, "order")) || 0,
      year: str(formData, "year"),
      role: str(formData, "role"),
      clientName: str(formData, "clientName"),
      industry: str(formData, "industry"),
      githubUrl,
      demoUrl,
      linkedinUrl,
      thumbnail: str(formData, "thumbnail"),
      ogImage: str(formData, "ogImage"),
      technologies: JSON.stringify(technologies),
      features: JSON.stringify(features),
      marketingServices: JSON.stringify(
        str(formData, "marketingServices")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      ),
      caseStudy: str(formData, "caseStudy"),
      completionStatus: str(formData, "completionStatus") || "Completed",
      source: str(formData, "source") || "manual",
      attribution: str(formData, "attribution") || "personal",
    };
    if (!["personal", "contributed", "client", "reference"].includes(data.attribution)) {
      data.attribution = "personal";
    }
    if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(data.status)) {
      return { ok: false, error: "Invalid status." };
    }

    const slugConflict = await prisma.project.findFirst({
      where: { slug, ...(id ? { id: { not: id } } : {}) },
    });
    if (slugConflict) return { ok: false, error: "That slug is already in use." };

    if (id) {
      await prisma.project.update({ where: { id }, data });
      await prisma.projectImage.deleteMany({ where: { projectId: id } });
      if (images.length) {
        await prisma.projectImage.createMany({
          data: images.map((i) => ({ ...i, projectId: id })),
        });
      }
      await logActivity(admin.id, "update", "project", id, title);
    } else {
      const created = await prisma.project.create({
        data: { ...data, images: { create: images } },
      });
      await logActivity(admin.id, "create", "project", created.id, title);
      refresh();
      redirect(`/admin/projects/${created.id}?saved=1`);
    }
    refresh();
    return { ok: true, message: "Project saved." };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: e instanceof Error ? e.message : "Save failed." };
  }
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  await prisma.project.delete({ where: { id } });
  await logActivity(admin.id, "delete", "project", id);
  refresh();
  redirect("/admin/projects");
}

export async function duplicateProjectAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const src = await prisma.project.findUnique({ where: { id }, include: { images: true } });
  if (!src) return;
  const copy = await prisma.project.create({
    data: {
      slug: `${src.slug}-copy-${Date.now().toString(36)}`,
      title: `${src.title} (Copy)`,
      tagline: src.tagline,
      description: src.description,
      category: src.category,
      status: "DRAFT",
      featured: false,
      order: src.order,
      year: src.year,
      role: src.role,
      clientName: src.clientName,
      industry: src.industry,
      githubUrl: src.githubUrl,
      demoUrl: src.demoUrl,
      linkedinUrl: src.linkedinUrl,
      thumbnail: src.thumbnail,
      ogImage: src.ogImage,
      technologies: src.technologies,
      marketingServices: src.marketingServices,
      caseStudy: src.caseStudy,
      completionStatus: src.completionStatus,
      source: src.source,
      images: { create: src.images.map((i) => ({ url: i.url, caption: i.caption, order: i.order })) },
    },
  });
  await logActivity(admin.id, "duplicate", "project", copy.id, src.title);
  refresh();
  redirect(`/admin/projects/${copy.id}`);
}

export async function quickProjectStatusAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const status = str(formData, "status");
  const featured = formData.get("featured") === "on";
  await prisma.project.update({
    where: { id },
    data: { status, ...(formData.has("featured") ? { featured } : {}) },
  });
  await logActivity(admin.id, `status_${status.toLowerCase()}`, "project", id);
  refresh();
}

// ================= GENERIC CONTENT ENTITIES =================

const ENTITIES = {
  skills: { model: () => prisma.skill, fields: ["name", "category"] },
  experience: { model: () => prisma.experience, fields: ["company", "role", "startDate", "endDate", "current", "location", "description", "technologies"] },
  education: { model: () => prisma.education, fields: ["degree", "institution", "period", "description"] },
  certifications: { model: () => prisma.certification, fields: ["title", "issuer", "year"] },
  achievements: { model: () => prisma.achievement, fields: ["title", "description"] },
  industries: { model: () => prisma.industry, fields: ["name", "slug", "description"] },
  marketing: { model: () => prisma.marketingService, fields: ["name", "category", "description"] },
} as const;

export type EntityName = keyof typeof ENTITIES;

export async function saveEntityAction(
  entity: EntityName,
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const cfg = ENTITIES[entity];
    const id = str(formData, "id");
    const data: Record<string, unknown> = {};
    for (const f of cfg.fields) {
      if (f === "technologies") {
        data[f] = JSON.stringify(str(formData, f).split(",").map((s) => s.trim()).filter(Boolean));
      } else if (f === "current") {
        data[f] = formData.get(f) === "on";
      } else {
        data[f] = str(formData, f);
      }
    }
    data.order = Number(str(formData, "order")) || 0;
    if (entity === "skills" && (!data.name || !data.category)) {
      return { ok: false, error: "Name and category are required." };
    }
    if (entity === "industries") {
      data.slug = slugify(String(data.slug || data.name));
      if (!data.name || !data.slug) return { ok: false, error: "Name is required." };
    }
    if (entity === "marketing" && !data.name) {
      return { ok: false, error: "Service name is required." };
    }
    const model = cfg.model() as never;
    if (id) {
      await (model as { update: (a: unknown) => Promise<unknown> }).update({ where: { id }, data });
      await logActivity(admin.id, "update", entity, id);
    } else {
      await (model as { create: (a: unknown) => Promise<unknown> }).create({ data });
      await logActivity(admin.id, "create", entity);
    }
    refresh();
    return { ok: true, message: "Saved." };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: e instanceof Error ? e.message : "Save failed." };
  }
}

export async function deleteEntityAction(entity: EntityName, formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const model = ENTITIES[entity].model() as never;
  await (model as { delete: (a: unknown) => Promise<unknown> }).delete({ where: { id } });
  await logActivity(admin.id, "delete", entity, id);
  refresh();
  redirect(`/admin/${entity === "certifications" ? "certifications" : entity}`);
}

// ================= SETTINGS =================

export async function saveSettingsAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const allowed = new Set([
      "site_name", "site_title", "tagline", "hero_subtitle",
      "hero_primary_cta", "hero_secondary_cta", "location", "email", "phone",
      "github_url", "linkedin_url", "resume_url", "about",
      "seo_title", "seo_description", "seo_keywords",
      "accent_color", "theme", "show_experience",
    ]);
    for (const [key, value] of formData.entries()) {
      if (!allowed.has(key)) continue;
      const v = String(value).trim();
      if (["github_url", "linkedin_url", "resume_url"].includes(key) && v && !/^(https?:\/\/|\/|#)/.test(v)) {
        return { ok: false, error: `${key} must be a URL or path.` };
      }
      await prisma.setting.upsert({
        where: { key },
        update: { value: v },
        create: { key, value: v },
      });
    }
      if (formData.has("__present_show_experience")) {
        const value = formData.get("show_experience") === "true" ? "true" : "false";
        await prisma.setting.upsert({
          where: { key: "show_experience" },
          update: { value },
          create: { key: "show_experience", value },
        });
      }
    await logActivity(admin.id, "update", "settings");
    refresh();
    return { ok: true, message: "Settings saved." };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: "Failed to save settings." };
  }
}

// ================= CONTACT MESSAGES =================

export async function updateMessageStatusAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!["NEW", "READ", "REPLIED", "ARCHIVED"].includes(status)) return;
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  await logActivity(admin.id, `message_${status.toLowerCase()}`, "message", id);
  refresh();
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const id = str(formData, "id");
  await prisma.contactMessage.delete({ where: { id } });
  await logActivity(admin.id, "delete", "message", id);
  refresh();
}

// ================= GITHUB SYNC =================

export async function syncGitHubReposAction(): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const token = process.env.GITHUB_TOKEN;
    const headers: Record<string, string> = {
      "User-Agent": "syed-mustafa-portfolio",
      Accept: "application/vnd.github+json",
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch("https://api.github.com/users/SYEDMUSTAFA0/repos?per_page=100&sort=pushed", {
      headers,
      next: { revalidate: 0 },
    });
    if (!res.ok) return { ok: false, error: `GitHub API error: ${res.status}` };
    const repos = (await res.json()) as {
      name: string; description: string | null; language: string | null;
      html_url: string; homepage: string | null; pushed_at: string; fork: boolean;
    }[];
    let created = 0;
    for (const r of repos) {
      if (r.fork) continue;
      const slug = slugify(r.name);
      const exists = await prisma.project.findFirst({
        where: { OR: [{ slug }, { githubUrl: r.html_url }] },
      });
      if (exists) continue;
      await prisma.project.create({
        data: {
          slug: `${slug}-${Date.now().toString(36)}`,
          title: r.name,
          tagline: r.description?.slice(0, 200) ?? "",
          description: r.description ?? "",
          category: "GitHub Import",
          status: "DRAFT",
          technologies: JSON.stringify(r.language ? [r.language] : []),
          githubUrl: r.html_url,
          demoUrl: r.homepage || "",
          year: r.pushed_at.slice(0, 4),
          source: "github",
          completionStatus: "Draft",
        },
      });
      created++;
    }
    await logActivity(admin.id, "github_sync", "github", "", `${created} drafts created`);
    refresh();
    return { ok: true, message: `Sync complete — ${created} new draft${created === 1 ? "" : "s"} imported.` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Sync failed." };
  }
}

export async function importRepoAction(formData: FormData): Promise<void> {
  const admin = await adminOrThrow();
  const repo = JSON.parse(str(formData, "repo")) as {
    name: string; description: string | null; language: string | null;
    html_url: string; homepage: string | null; pushed_at: string;
  };
  const slug = `${slugify(repo.name)}-${Date.now().toString(36)}`;
  await prisma.project.create({
    data: {
      slug,
      title: repo.name,
      tagline: repo.description?.slice(0, 200) ?? "",
      description: repo.description ?? "",
      category: "GitHub Import",
      status: "DRAFT",
      technologies: JSON.stringify(repo.language ? [repo.language] : []),
      githubUrl: repo.html_url,
      demoUrl: repo.homepage || "",
      year: repo.pushed_at.slice(0, 4),
      source: "github",
      completionStatus: "Draft",
    },
  });
  await logActivity(admin.id, "github_import", "project", "", repo.name);
  refresh();
  redirect("/admin/projects?status=DRAFT");
}

// ================= MANUAL / LINKEDIN IMPORT =================

export async function importManualProjectAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const title = str(formData, "title");
    if (!title) return { ok: false, error: "Title is required." };
    const techRaw = str(formData, "technologies");
    const technologies = techRaw
      ? techRaw.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const demoUrl = str(formData, "demoUrl");
    const githubUrl = str(formData, "githubUrl");
    const linkedinUrl = str(formData, "linkedinUrl");
    for (const [label, url] of [["Demo URL", demoUrl], ["GitHub URL", githubUrl], ["LinkedIn URL", linkedinUrl]] as const) {
      if (url && !/^https?:\/\//i.test(url)) return { ok: false, error: `${label} must be a valid URL.` };
    }
    const mktServices = str(formData, "marketingServices")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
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
        githubUrl,
        demoUrl,
        linkedinUrl,
        technologies: JSON.stringify(technologies),
        marketingServices: JSON.stringify(mktServices),
        caseStudy: str(formData, "notes"),
        completionStatus: "Draft",
        source: str(formData, "source") || "linkedin",
      },
    });
    await logActivity(admin.id, "import_project", "project", created.id, title);
    refresh();
    return { ok: true, message: `"${title}" imported as a draft. Review and publish it in Projects.` };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Session expired." };
    return { ok: false, error: "Import failed." };
  }
}

// ================= RESUME =================

export async function saveResumeAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await adminOrThrow();
    const dataUrl = str(formData, "resumeData");
    const url = str(formData, "resumeUrl");
    if (dataUrl) {
      if (!dataUrl.startsWith("data:application/pdf")) {
        return { ok: false, error: "Please upload a PDF file." };
      }
      await prisma.setting.upsert({ where: { key: "resume_data" }, update: { value: dataUrl }, create: { key: "resume_data", value: dataUrl } });
      await prisma.setting.upsert({ where: { key: "resume_url" }, update: { value: "/dl/resume" }, create: { key: "resume_url", value: "/dl/resume" } });
      await logActivity(admin.id, "resume_upload", "resume");
    } else if (url) {
      if (!/^(https?:\/\/|\/)/.test(url)) return { ok: false, error: "Resume URL must be absolute or a site path." };
      await prisma.setting.upsert({ where: { key: "resume_url" }, update: { value: url }, create: { key: "resume_url", value: url } });
      await prisma.setting.upsert({ where: { key: "resume_data" }, update: { value: "" }, create: { key: "resume_data", value: "" } });
      await logActivity(admin.id, "resume_url", "resume");
    } else {
      return { ok: false, error: "Provide a PDF upload or a URL." };
    }
    refresh();
    return { ok: true, message: "Resume updated." };
  } catch {
    return { ok: false, error: "Failed to update resume." };
  }
}
