export type PortfolioProject = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  industry: string;
  year: string;
  role: string;
  clientName: string;
  technologies: string[];
  features: string[];
  featured: boolean;
  completionStatus: string;
  githubUrl: string;
  demoUrl: string;
  linkedinUrl: string;
  media: string | null;
  mediaSource: "cms" | "og" | "twitter" | "screenshot" | "none";
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
};

export type PortfolioSkill = {
  name: string;
  category: string;
};

export type PortfolioIndustry = {
  name: string;
  slug: string;
  description: string;
};

export type PortfolioEducation = {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string;
};

export type PortfolioCertification = {
  id: string;
  title: string;
  issuer: string;
  year: string;
};

export type PortfolioExperience = {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string;
  technologies: string[];
};

export type PortfolioMarketing = {
  id: string;
  name: string;
  category: string;
  description: string;
};

export type PortfolioProps = {
  settings: Record<string, string>;
  projects: PortfolioProject[];
  skills: PortfolioSkill[];
  industries: PortfolioIndustry[];
  education: PortfolioEducation[];
  certifications: PortfolioCertification[];
  marketing: PortfolioMarketing[];
  experience: PortfolioExperience[];
};
