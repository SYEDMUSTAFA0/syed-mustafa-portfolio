import { prisma } from "./prisma";
import type { Project, ProjectImage } from "@prisma/client";

export type ProjectWithImages = Project & { images: ProjectImage[] };

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function getSetting(key: string, fallback = ""): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function getPublishedProjects(): Promise<ProjectWithImages[]> {
  const projects = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    include: { images: { orderBy: { order: "asc" } } },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
  });
  // Live-website projects first; GitHub-only and link-less projects after.
  return projects.sort((a, b) => {
    const tier = (p: ProjectWithImages) => (p.demoUrl ? 0 : 1);
    return tier(a) - tier(b);
  });
}

export async function getFeaturedProjects(): Promise<ProjectWithImages[]> {
  return prisma.project.findMany({
    where: { status: "PUBLISHED", featured: true },
    include: { images: { orderBy: { order: "asc" } } },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
}

export async function getProjectBySlug(slug: string): Promise<ProjectWithImages | null> {
  return prisma.project.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { images: { orderBy: { order: "asc" } } },
  });
}

export async function getProjectsForSitemap(): Promise<{ slug: string; updatedAt: Date }[]> {
  return prisma.project.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true },
  });
}

export const getSkills = () =>
  prisma.skill.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] });

export const getExperience = () =>
  prisma.experience.findMany({ orderBy: [{ order: "asc" }, { startDate: "desc" }] });

export const getEducation = () =>
  prisma.education.findMany({ orderBy: { order: "asc" } });

export const getCertifications = () =>
  prisma.certification.findMany({ orderBy: { order: "asc" } });

export const getAchievements = () =>
  prisma.achievement.findMany({ orderBy: { order: "asc" } });

export const getIndustries = () =>
  prisma.industry.findMany({ orderBy: { order: "asc" } });

export const getMarketingServices = () =>
  prisma.marketingService.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] });
