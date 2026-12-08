import { PortfolioExperience } from "@/components/portfolio/PortfolioExperience";
import type { PortfolioProject } from "@/components/portfolio/types";
import {
  getCertifications,
  getEducation,
  getExperience,
  getIndustries,
  getMarketingServices,
  getPublishedProjects,
  getSettings,
  getSkills,
} from "@/lib/data";
import { resolveProjectMedia } from "@/lib/project-media";
import { parseJsonArray } from "@/lib/utils";

export const revalidate = 60;

export default async function Home() {
  const settings = await getSettings();
  const showExperience = settings.show_experience === "true";

  const [projects, skills, industries, education, certifications, marketing, experience] =
    await Promise.all([
      getPublishedProjects(),
      getSkills(),
      getIndustries(),
      getEducation(),
      getCertifications(),
      getMarketingServices(),
      showExperience ? getExperience() : Promise.resolve([]),
    ]);

  const publicProjects: PortfolioProject[] = await Promise.all(
    projects.map(async (project) => {
      const resolved = await resolveProjectMedia({
        thumbnail: project.thumbnail,
        ogImage: project.ogImage,
        firstImageUrl: project.images[0]?.url,
        demoUrl: project.demoUrl,
      });

      return {
        slug: project.slug,
        title: project.title,
        tagline: project.tagline,
        description: project.description,
        category: project.category,
        industry: project.industry,
        year: project.year,
        role: project.role,
        clientName: project.clientName,
        technologies: parseJsonArray(project.technologies),
        features: parseJsonArray(project.features),
        featured: project.featured,
        completionStatus: project.completionStatus,
        githubUrl: project.githubUrl,
        demoUrl: project.demoUrl,
        linkedinUrl: project.linkedinUrl,
        media: resolved.image,
        mediaSource: resolved.imageSource,
        ogTitle: resolved.ogTitle,
        ogDescription: resolved.ogDescription,
        ogUrl: resolved.ogUrl,
      };
    })
  );

  return (
    <PortfolioExperience
      settings={settings}
      projects={publicProjects}
      skills={skills.map((s) => ({ name: s.name, category: s.category }))}
      industries={industries.map((i) => ({
        name: i.name,
        slug: i.slug,
        description: i.description,
      }))}
      education={education}
      certifications={certifications}
      marketing={marketing.map((m) => ({
        id: m.id,
        name: m.name,
        category: m.category,
        description: m.description,
      }))}
      experience={experience.map((e) => ({
        id: e.id,
        company: e.company,
        role: e.role,
        startDate: e.startDate,
        endDate: e.endDate,
        current: e.current,
        location: e.location,
        description: e.description,
        technologies: parseJsonArray(e.technologies),
      }))}
    />
  );
}
