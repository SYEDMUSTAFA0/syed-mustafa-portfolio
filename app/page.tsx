import { AtelierPortfolio, type AtelierProject } from "@/components/atelier/AtelierPortfolio";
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
import { parseJsonArray } from "@/lib/utils";

export const revalidate = 60;

export default async function Home() {
  const settings = await getSettings();
  const showExperience = settings.show_experience === "true";
  const [projects, skills, industries, education, certifications, marketing, experience] = await Promise.all([
    getPublishedProjects(),
    getSkills(),
    getIndustries(),
    getEducation(),
    getCertifications(),
    getMarketingServices(),
    showExperience ? getExperience() : Promise.resolve([]),
  ]);

  const publicProjects: AtelierProject[] = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    description: project.description,
    category: project.category,
    industry: project.industry,
    year: project.year,
    role: project.role,
    technologies: parseJsonArray(project.technologies),
    featured: project.featured,
    completionStatus: project.completionStatus,
    githubUrl: project.githubUrl,
    demoUrl: project.demoUrl,
    media: project.thumbnail || project.ogImage || project.images[0]?.url || null,
  }));

  return <AtelierPortfolio
    settings={settings}
    projects={publicProjects}
    skills={skills.map((skill) => ({ name: skill.name, category: skill.category }))}
    industries={industries.map((industry) => ({ name: industry.name, description: industry.description }))}
    education={education}
    certifications={certifications}
    marketing={marketing}
    experience={experience}
  />;
}
