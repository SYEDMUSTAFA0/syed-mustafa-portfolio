// Seed script — populates the portfolio with verified content from the resume
// and public GitHub repositories. Idempotent: safe to re-run (skips existing slugs/emails).
// Admin account is created from ADMIN_EMAIL / ADMIN_PASSWORD env vars.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const J = (v) => JSON.stringify(v);

const settings = {
  site_name: "Syed Mustafa",
  site_title: "Syed Mustafa — Full Stack Developer",
  tagline: "Building Digital Experiences That Move Businesses Forward.",
  hero_subtitle:
    "I'm Syed Mustafa — a Full Stack Developer creating modern web applications, interactive interfaces and scalable digital experiences.",
  hero_primary_cta: "View Projects",
  hero_secondary_cta: "Contact Me",
  location: "Bangalore, India",
  email: "musu92syed@gmail.com",
  phone: "09611928400",
  github_url: "https://github.com/SYEDMUSTAFA0",
  linkedin_url: "https://www.linkedin.com/in/syed-mustafa-3a633326b/",
  resume_url: "/resume/Syed_Mustafa_Resume.pdf",
  about:
    "I'm a Full Stack Developer based in Bangalore with 3+ years of experience building responsive, scalable web applications. I work across the stack — Angular, React.js, Next.js and TypeScript on the frontend; Node.js, PHP, Python and ASP.NET Core on the backend; MySQL and SQL Server for data. I've delivered GIS-based web mapping solutions with OpenLayers, integrated REST APIs, and optimized frontend performance in Agile teams.",
  seo_title: "Syed Mustafa — Full Stack Developer | Portfolio",
  seo_description:
    "Portfolio of Syed Mustafa, a Full Stack Developer in Bangalore specializing in Angular, React.js, Next.js, Node.js, PHP and GIS web mapping applications.",
  seo_keywords: "Full Stack Developer, Angular, React, Next.js, Node.js, Portfolio, Bangalore",
};

const projects = [
  // ---- Resume projects (source: resume) ----
  {
    slug: "fundsindia",
    title: "FundsIndia",
    tagline: "Financial services web application modules",
    description:
      "Developed and enhanced financial services web application modules with responsive dashboards and data-driven user interfaces for investment and portfolio management workflows.",
    category: "FinTech",
    year: "2026",
    role: "Full Stack Developer",
    technologies: J(["Next.js", "TypeScript", "Tailwind CSS", "Strapi"]),
    completionStatus: "Completed",
    featured: true,
    order: 1,
    source: "resume",
    status: "PUBLISHED",
    githubUrl: "",
    demoUrl: "",
    caseStudy:
      "### Overview\nFinancial services platform work at Synergos Tech. Built and enhanced web application modules using Next.js, TypeScript and Tailwind CSS, backed by a Strapi CMS.\n\n### What I did\n- Developed responsive dashboards and data-driven user interfaces\n- Integrated APIs for investment and portfolio management workflows\n- Delivered new features and bug fixes in Agile sprint cycles\n\n### Stack\nNext.js, TypeScript, Tailwind CSS, Strapi",
  },
  {
    slug: "worldcast-systems",
    title: "WorldCast Systems",
    tagline: "Responsive web application interfaces and reusable UI components",
    description:
      "Developed responsive web application interfaces and reusable UI components, integrating REST APIs to manage and display dynamic content across desktop and mobile.",
    category: "Web Application",
    year: "2025",
    role: "Full Stack Developer",
    technologies: J(["React.js", "TypeScript", "JavaScript", "REST APIs"]),
    completionStatus: "Completed",
    featured: false,
    order: 2,
    source: "resume",
    status: "PUBLISHED",
  },
  {
    slug: "flight-booking-platform",
    title: "Flight Booking Platform",
    tagline: "Booking and search interfaces for airline reservation systems",
    description:
      "Developed booking and search interfaces for airline reservation systems, integrating third-party APIs for flight search and booking workflows with responsive UI.",
    category: "Travel & Booking",
    year: "2023",
    role: "Front-End Developer",
    technologies: J(["Angular", "TypeScript", "PHP"]),
    completionStatus: "Completed",
    featured: false,
    order: 3,
    source: "resume",
    status: "PUBLISHED",
  },
  {
    slug: "capifunds",
    title: "Capifunds",
    tagline: "Job portal connecting recruiters and job seekers",
    description:
      "Developed a job portal connecting recruiters and job seekers, implementing job application management and authentication features with responsive interfaces for desktop and mobile.",
    category: "Job Portal",
    year: "2024",
    role: "Full Stack Developer",
    technologies: J(["Angular", "PHP", "MySQL", "Bootstrap"]),
    completionStatus: "Completed",
    featured: false,
    order: 4,
    source: "resume",
    status: "PUBLISHED",
  },
  // ---- GitHub repositories (source: github, verified public) ----
  {
    slug: "strikegrid",
    title: "STRIKEGRID (SECTOR 09)",
    tagline: "3D tactical FPS built with Three.js and WebGL",
    description:
      "A browser-based tactical first-person shooter built with Three.js, WebGL and Web Audio. Battle wave-based tactical squads across Dusk Yard, Arctic Outpost and Desert Compound; explore named zones, customize weapon finishes and wield rifles, shotgun, marksman rifle, combat knife and frag grenades.",
    category: "Game / 3D",
    year: "2026",
    role: "Developer",
    technologies: J(["TypeScript", "Three.js", "React Three Fiber", "WebGL", "Web Audio"]),
    completionStatus: "In Progress",
    featured: true,
    order: 5,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/STRIKEGRID",
    demoUrl: "",
  },
  {
    slug: "seva-flow-karnataka",
    title: "Seva Flow Karnataka",
    tagline: "Citizen services prototype for Karnataka government workflows",
    description:
      "A prototype civic-services application for Karnataka. Citizen-facing government services remain available through official Nadakacheri / Seva Sindhu portals — this project is a design and workflow prototype.",
    category: "Government / Civic",
    year: "2026",
    role: "Developer",
    technologies: J(["TypeScript", "Next.js", "Tailwind CSS"]),
    completionStatus: "Prototype",
    featured: true,
    order: 6,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/seva-flow-karnataka",
    demoUrl: "https://seva-flow-karnataka.vercel.app/",
  },
  {
    slug: "nfs-trade-course-website",
    title: "NFS Trade — Course Website",
    tagline: "Educational platform for trade courses",
    description:
      "NFS Trade is an educational platform offering comprehensive trade courses to aspiring traders, providing a structured learning experience to gain the skills needed to navigate financial markets.",
    category: "Education",
    year: "2024",
    role: "Developer",
    technologies: J(["HTML", "CSS", "JavaScript"]),
    completionStatus: "Completed",
    featured: false,
    order: 7,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/course-website",
  },
  {
    slug: "movie-search-app",
    title: "Movie Search App",
    tagline: "React movie discovery application",
    description:
      "A movie search application built with React, bundling for production with an optimized build for best performance.",
    category: "Web Application",
    year: "2024",
    role: "Developer",
    technologies: J(["React", "JavaScript"]),
    completionStatus: "Completed",
    featured: false,
    order: 8,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/movie-search-app",
  },
  {
    slug: "pos-billing-software",
    title: "POS Billing Software",
    tagline: "Retail point-of-sale billing, inventory and reporting",
    description:
      "A POS billing system designed for retail stores with billing, inventory management, reports and user management.",
    category: "Business Tool",
    year: "2026",
    role: "Developer",
    technologies: J(["JavaScript", "Node.js"]),
    completionStatus: "In Progress",
    featured: false,
    order: 9,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/POS-billing-software",
  },
  {
    slug: "product-management-app",
    title: "Product Management App",
    tagline: "CRUD operations demo with React, Node.js and MongoDB",
    description:
      "A simple Product Management System demonstrating CRUD operations built with ReactJS, NodeJS and MongoDB.",
    category: "Web Application",
    year: "2025",
    role: "Developer",
    technologies: J(["React", "Node.js", "MongoDB"]),
    completionStatus: "Completed",
    featured: false,
    order: 10,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/PRODUCT-MANAGEMENT-APP-CRUDOPERATIONS",
  },
  {
    slug: "home-loan-system",
    title: "Home Loan System",
    tagline: "PHP-based home loan management on XAMPP",
    description:
      "A lightweight PHP-based Home Loan Management System for XAMPP deployment. Streamlines the loan application process — users can apply for home loans, track approval status and manage repayments through a simple web interface.",
    category: "Web Application",
    year: "2025",
    role: "Developer",
    technologies: J(["PHP", "MySQL", "XAMPP"]),
    completionStatus: "Completed",
    featured: false,
    order: 11,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/home_loan_system",
  },
  {
    slug: "spam-email-prediction",
    title: "Spam Email Prediction",
    tagline: "ML/NLP spam detection system",
    description:
      "A spam email prediction system using machine learning and natural language processing techniques.",
    category: "Machine Learning",
    year: "2026",
    role: "Developer",
    technologies: J(["Python", "Machine Learning", "NLP"]),
    completionStatus: "Completed",
    featured: false,
    order: 12,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/spam-email-prediction",
  },
  {
    slug: "carbook",
    title: "CarBook",
    tagline: "Platform for simplifying car ownership",
    description:
      "CarBook is a platform for simplifying car ownership — helping owners manage their vehicles in one place.",
    category: "Web Application",
    year: "2024",
    role: "Developer",
    technologies: J(["HTML", "CSS", "JavaScript"]),
    completionStatus: "Completed",
    featured: false,
    order: 13,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/carbook-master",
  },
  {
    slug: "amaze-ecommerce",
    title: "Amaze Ecommerce",
    tagline: "Feature-rich e-commerce platform template",
    description:
      "Amaze-Ecommerce is a versatile e-commerce platform template designed to help businesses create online stores with an intuitive interface and robust functionality.",
    category: "E-commerce",
    year: "2024",
    role: "Developer",
    technologies: J(["HTML", "CSS", "JavaScript", "Bootstrap"]),
    completionStatus: "Completed",
    featured: false,
    order: 14,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/Amaze-ecommerce",
  },
  {
    slug: "graphifyjs",
    title: "GraphifyJS",
    tagline: "Dynamic front-end graph charting",
    description:
      "A dynamic front-end repository for creating graph charts, with customizable graph templates seamlessly integrated with JavaScript for easy implementation.",
    category: "Library",
    year: "2024",
    role: "Developer",
    technologies: J(["JavaScript", "HTML", "CSS"]),
    completionStatus: "Completed",
    featured: false,
    order: 15,
    source: "github",
    status: "PUBLISHED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/GraphifyJS",
  },
  {
    slug: "ll-flight",
    title: "LL Flight",
    tagline: "Flight index page design",
    description:
      "Flight index page design and layout, built as a front-end design project.",
    category: "UI Design",
    year: "2024",
    role: "Developer",
    technologies: J(["HTML", "CSS", "JavaScript"]),
    completionStatus: "Completed",
    featured: false,
    order: 16,
    source: "github",
    status: "ARCHIVED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/LL-flight",
  },
  {
    slug: "owlcarousel-source",
    title: "Owl Carousel Source",
    tagline: "Responsive jQuery carousel plugin source",
    description:
      "Source code for Owl Carousel, a responsive and customizable jQuery carousel plugin for displaying images, videos and other media.",
    category: "Library",
    year: "2024",
    role: "Developer",
    technologies: J(["jQuery", "JavaScript", "HTML", "CSS"]),
    completionStatus: "Completed",
    featured: false,
    order: 17,
    source: "github",
    status: "ARCHIVED",
    githubUrl: "https://github.com/SYEDMUSTAFA0/OwlCarousel-Source",
  },
];

const skills = [
  // Frontend
  ["HTML5", "Frontend"], ["CSS3", "Frontend"], ["JavaScript", "Frontend"],
  ["jQuery", "Frontend"], ["Bootstrap", "Frontend"], ["TypeScript", "Frontend"],
  ["Angular", "Frontend"], ["Next.js", "Frontend"], ["React.js", "Frontend"],
  // Backend
  ["Node.js", "Backend"], ["PHP", "Backend"], ["Python", "Backend"],
  ["ASP.NET Core", "Backend"], ["REST APIs", "Backend"],
  // Databases
  ["MySQL", "Databases"], ["SQL Server", "Databases"], ["MongoDB", "Databases"],
  // Cloud
  ["AWS", "Cloud"], ["GCP", "Cloud"],
  // Tools
  ["Git", "Tools"], ["GitHub", "Tools"], ["JIRA", "Tools"], ["VS Code", "Tools"],
  ["Figma", "Tools"], ["Canva", "Tools"], ["Adobe XD", "Tools"],
  // Additional
  ["LLM Integration", "Additional"], ["Prompt Engineering", "Additional"],
  ["Workflow Automation", "Additional"], ["AI Tooling", "Additional"],
  ["OpenLayers", "Additional"], ["GeoJSON", "Additional"], ["WMS", "Additional"],
  ["WMTS", "Additional"], ["Postman", "Additional"], ["API Testing", "Additional"],
  ["SEO", "Additional"], ["Schema Markup", "Additional"], ["XML Sitemaps", "Additional"],
  ["Component-Based Architecture", "Additional"], ["Frontend Optimization", "Additional"],
  ["Git Workflow", "Additional"], ["Version Control", "Additional"],
  ["Responsive Web Design", "Additional"], ["Cross-Browser Compatibility", "Additional"],
  ["Agile", "Methodologies"], ["Scrum", "Methodologies"], ["SDLC", "Methodologies"],
].map(([name, category], i) => ({ name, category, order: i }));

const experience = [
  {
    company: "Synergos Tech Pvt Ltd",
    role: "Full Stack Developer",
    startDate: "Dec 2025",
    endDate: "",
    current: true,
    location: "Bangalore, India",
    technologies: J(["Angular", "React.js", "Next.js", "TypeScript", "PHP", "Python", "MySQL", "OpenLayers", "GeoJSON", "WMS", "WMTS"]),
    description: [
      "Developed and maintained 10+ scalable web application modules using Angular, React.js, Next.js, TypeScript, PHP, Python and MySQL.",
      "Designed responsive and user-friendly interfaces ensuring cross-browser compatibility.",
      "Built and integrated RESTful APIs to enable seamless communication between frontend and backend systems.",
      "Optimized application performance, reducing page load times and improving user experience.",
      "Collaborated with designers, product managers and backend developers in Agile environments.",
      "Developed interactive geospatial applications using OpenLayers, GeoJSON, WMS and WMTS services.",
    ].join("\n"),
    order: 0,
  },
  {
    company: "Provab Technosoft Pvt Ltd",
    role: "UI Developer",
    startDate: "Nov 2023",
    endDate: "Jun 2024",
    current: false,
    location: "",
    technologies: J(["Angular", "JavaScript", "jQuery", "HTML5", "CSS3"]),
    description: [
      "Developed responsive travel and booking applications using Angular, JavaScript, jQuery, HTML5 and CSS3.",
      "Collaborated with backend teams to integrate APIs and dynamic data-driven features.",
      "Improved website responsiveness across desktop, tablet and mobile devices.",
      "Participated in Agile sprint planning, standups and code review processes.",
      "Utilized Git and GitHub for version control and collaborative development.",
    ].join("\n"),
    order: 1,
  },
  {
    company: "Spoclearn Private Limited",
    role: "Front-End Developer",
    startDate: "Jan 2022",
    endDate: "Jun 2023",
    current: false,
    location: "",
    technologies: J(["Angular", "TypeScript"]),
    description: [
      "Collaborated with senior developers to understand project requirements and specifications.",
      "Implemented features and functionality according to project requirements.",
      "Wrote unit tests to ensure code quality and maintainability.",
      "Debugged and troubleshot issues in existing Angular applications.",
      "Learned and applied Angular concepts such as components, services, modules and routing.",
      "Developed dynamic and interactive frontend interfaces.",
    ].join("\n"),
    order: 2,
  },
];

const education = [
  {
    degree: "Bachelor of Computer Applications (BCA)",
    institution: "Bangalore, India",
    period: "2019 – 2022",
    description: "",
    order: 0,
  },
];

const certifications = [
  { title: "Software Developer Certification", issuer: "National Skill Development Corporation (NSDC)", year: "2023", order: 0 },
  { title: "Full Stack Development Training", issuer: "", year: "", order: 1 },
  { title: "Angular Development Training", issuer: "", year: "", order: 2 },
];

const achievements = [
  { title: "25% faster page loads", description: "Improved page load performance by 25% through frontend optimization techniques.", order: 0 },
  { title: "10+ scalable modules", description: "Developed and maintained 10+ scalable web application modules.", order: 1 },
  { title: "REST API integration", description: "Integrated multiple REST API endpoints between frontend and backend systems.", order: 2 },
  { title: "Fewer UI defects", description: "Reduced UI defects through code reviews and testing practices.", order: 3 },
  { title: "GIS web mapping", description: "Built GIS-based web mapping solutions using OpenLayers, GeoJSON, WMS and WMTS.", order: 4 },
  { title: "Agile delivery", description: "Successfully delivered Angular, React.js and Next.js based applications in Agile environments.", order: 5 },
];

async function main() {
  // ---- Admin user ----
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const exists = await prisma.adminUser.findUnique({ where: { email } });
    if (!exists) {
      await prisma.adminUser.create({
        data: {
          email,
          name: "Syed Mustafa",
          passwordHash: await bcrypt.hash(password, 12),
          role: "admin",
        },
      });
      console.log(`Admin user created: ${email}`);
    } else {
      console.log(`Admin user already exists: ${email}`);
    }
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin creation.");
  }

  // ---- Settings ----
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  // ---- Projects ----
  for (const p of projects) {
    const { technologies, ...rest } = p;
    const existing = await prisma.project.findUnique({ where: { slug: p.slug } });
    if (existing) {
      // update editable fields, keep admin edits to status/featured? keep simple: update content fields
      await prisma.project.update({ where: { slug: p.slug }, data: { ...rest, technologies } });
    } else {
      await prisma.project.create({ data: { ...rest, technologies } });
    }
  }
  console.log(`Projects seeded: ${projects.length}`);

  // ---- Skills / Experience / Education / Certifications / Achievements ----
  const count = async (m) => m.count();
  if ((await count(prisma.skill)) === 0) await prisma.skill.createMany({ data: skills });
  if ((await count(prisma.experience)) === 0) await prisma.experience.createMany({ data: experience });
  if ((await count(prisma.education)) === 0) await prisma.education.createMany({ data: education });
  if ((await count(prisma.certification)) === 0) await prisma.certification.createMany({ data: certifications });
  if ((await count(prisma.achievement)) === 0) await prisma.achievement.createMany({ data: achievements });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
