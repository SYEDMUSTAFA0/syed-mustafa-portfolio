// Import the 27 LinkedIn project URLs as DRAFT projects with real OG metadata.
// Dedupes by canonical URL, merges into existing records where URLs match,
// applies LinkedIn-verified skills only where the association is known.
// Run: npx tsx scripts/import-linkedin.ts
import { PrismaClient } from "@prisma/client";
import { fetchSiteMetadata, withScreenshotFallback, type SiteMetadata } from "../lib/import-meta";
import { slugify } from "../lib/utils";

const prisma = new PrismaClient();

const BAD_IMAGE_HOST = /(\.example|\.invalid|\.test|\.localhost)$/i;

function canonUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    let h = u.hostname.toLowerCase();
    if (h.startsWith("www.")) h = h.slice(4);
    const port = u.port ? `:${u.port}` : "";
    const path = u.pathname.replace(/\/+$/, "");
    return `${u.protocol}//${h}${port}${path}`.toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}

function isBogusImage(url: string): boolean {
  if (!url) return true;
  try {
    return BAD_IMAGE_HOST.test(new URL(url).hostname);
  } catch {
    return true;
  }
}

async function resolveImage(meta: SiteMetadata): Promise<string> {
  const shot = await withScreenshotFallback(meta, true);
  for (const c of [meta.image, shot.image]) {
    if (c && !isBogusImage(c)) return c;
  }
  try {
    const u = new URL(meta.requestedUrl);
    return `https://image.thum.io/get/width/1200/crop/800/${u.origin}${u.pathname}`;
  } catch {
    return "";
  }
}

interface SiteData {
  url: string;
  mergeSlug?: string; // merge into this existing project slug instead of creating
  title?: string;
  tagline?: string;
  description: string;
  features: string[];
  category: string;
  industry: string;
  technologies?: string[]; // overrides detected tech when provided
  attribution: "personal" | "contributed" | "client" | "reference";
}

const SITES: SiteData[] = [
  {
    url: "https://www.fundsindia.com/",
    mergeSlug: "fundsindia",
    description: "", // curated text applied via EXISTING_UPDATES
    features: [],
    category: "Finance & FinTech",
    industry: "Mutual Funds & Investment",
    attribution: "personal",
  },
  {
    url: "https://synergostech.com/",
    title: "Synergos — Brand Acceleration",
    description: `Synergos Tech Consulting Services Pvt. Ltd is a Bangalore-based brand acceleration consultancy. The website presents the firm's offer — helping brands grow beyond a single point — alongside its service portfolio, company information and contact channels.

As the company's own digital presence, the site functions as both a credibility anchor for prospective clients and a lead-generation front door: visitors can browse what the firm offers, review the registered business address and reach the team directly. It is built on Next.js with Cloudflare in front and is designed as a fast, content-led corporate experience.`,
    features: [
      "Corporate showcase for Synergos Tech Consulting Services, Bengaluru",
      "Service portfolio and 'what we offer' presentation",
      "Registered address and direct contact channels",
      "Next.js frontend deployed behind Cloudflare",
    ],
    category: "Agency & Services",
    industry: "Brand & Marketing Consulting",
    // LinkedIn-verified skills for Synergos
    technologies: ["PhpMyAdmin", "MySQL", "PostgreSQL", "MVC", "HTML5", "CSS3", "JavaScript", "Next.js", "Progressive Web Apps (PWAs)"],
    attribution: "personal",
  },
  {
    url: "http://neerguard.com/",
    title: "NeerGuard — RO Service in Bangalore",
    description: `NeerGuard is a local service business website for RO water purifier repair, installation and maintenance in Bangalore. The site is built around one primary conversion action — booking a service visit by phone — supported by trust signals around reliability and affordability.

The single-page experience presents the service offering, coverage area and a prominent call-to-action, keeping the path from discovery to booking short for a local-services audience.`,
    features: [
      "RO water purifier repair, installation and maintenance services",
      "Bangalore service-area positioning",
      "Click-to-call booking conversion (9886786866)",
      "Mobile-first local business layout",
    ],
    category: "Local Business",
    industry: "Home Services",
    // LinkedIn-verified skills for NeerGuard
    technologies: ["Angular", "HTML5", "CSS3", "JavaScript", "PHP", "Figma", "MySQL", "Responsive Web Design"],
    attribution: "contributed",
  },
  {
    url: "http://aainafurniture.in/",
    title: "Aaina Furniture — Premium Furniture in Bangalore",
    description: `Aaina Furniture is an Indian furniture brand website showcasing premium sofas, custom furniture and modern collections for the Bangalore market. The site positions furniture as lifestyle-led — 'designed for the way you live' — and drives two conversion paths: WhatsApp enquiries and showroom visit bookings.

The catalogue presentation emphasises customisation and curated collections, with dedicated hero content for the brand's custom studio. As a PHP-powered storefront it combines catalogue browsing with direct-contact commerce typical of high-consideration furniture purchases.`,
    features: [
      "Premium sofas, custom furniture and modern collections catalogue",
      "Custom furniture studio showcase",
      "WhatsApp enquiry and showroom-visit booking",
      "Bangalore-focused retail positioning",
    ],
    category: "E-commerce",
    industry: "Furniture & Home Decor",
    attribution: "reference",
  },
  {
    url: "https://www.idfcfirst.bank.in/",
    title: "IDFC FIRST Bank — Personal Banking, Loans & Investments",
    description: `IDFC FIRST Bank is one of India's leading private-sector banks. The website is the bank's full digital front door — personal and business banking, savings and salary accounts, loans, credit cards, investments, NRI services, insurance and payments — alongside netbanking and mobile-banking login access.

The platform serves retail and business customers researching products and existing customers managing accounts, structured around product discovery, rate information and service journeys typical of a major retail bank's web presence.`,
    features: [
      "Full retail banking product range: accounts, loans, cards, investments",
      "Personal, business, NRI and priority banking segments",
      "Netbanking and mobile-banking login access",
      "Rates, offers and service-request journeys",
    ],
    category: "Finance & Banking",
    industry: "Retail Banking",
    attribution: "reference",
  },
  {
    url: "https://capifund.us/",
    mergeSlug: "capifunds",
    title: "CAPIFUND — Business & Project Funding USA",
    description: `CAPIFUND is a US-based funding consultancy helping businesses and project developers access capital through debt, equity and real estate financing routes. The website guides applicants through funding options and captures project submissions for evaluation.

The platform explains the different funding structures available, positions CAPIFUND as an intermediary between capital seekers and funders, and provides a clear intake path for businesses to submit their projects and explore funding opportunities.`,
    features: [
      "Business funding and project funding guidance",
      "Debt, equity and real-estate financing pathways",
      "Project submission and funding exploration intake",
      "US-market funding consultancy positioning",
    ],
    category: "Finance & Funding",
    industry: "Financial Services",
    attribution: "personal",
  },
  {
    url: "https://www.creditaccess.com/",
    title: "CreditAccess India — Financial Inclusion",
    description: `CreditAccess India (CAI) is the corporate website of a well-established Indian NBFC focused on financial inclusion. The company provides working-capital loans and other financial services to small businesses and entrepreneurs across India — the 'hidden backbone of the local economy' — and funds itself globally.

The site combines corporate credibility (investor-facing financial standing, growth history since 2008) with human storytelling — customer stories from entrepreneurs in Karnataka's coffee-growing regions — to communicate both institutional scale and grassroots impact.`,
    features: [
      "Working-capital loans and financial services for small Indian businesses",
      "Financial-inclusion mission across underserved markets",
      "Customer impact stories from rural entrepreneurs",
      "Investor-grade corporate presentation",
    ],
    category: "Finance & Banking",
    industry: "NBFC & Microfinance",
    attribution: "reference",
  },
  {
    url: "https://www.vridhihomefinance.com/",
    title: "Vridhi Home Finance — Affordable Home Loans",
    description: `Vridhi Home Finance is a Housing Finance Company (HFC) website offering affordable home loans across India. The site presents loan products, eligibility guidance and the company's value proposition — homeownership at accessible interest rates for every individual.

As a lead-generation front for a regulated financial product, the experience focuses on clarity: what the company offers, who it serves and how prospective borrowers begin the application journey.`,
    features: [
      "Affordable home loan products for Indian homebuyers",
      "Housing Finance Company (HFC) positioning",
      "Loan information and application guidance",
      "Rate-conscious borrower messaging",
    ],
    category: "Finance & Banking",
    industry: "Housing Finance",
    attribution: "reference",
  },
  {
    url: "https://holidayscenter.com/",
    title: "Holidays Center — Travel Deals & Holiday Packages",
    description: `Holidays Center is an online travel-booking portal offering holiday packages, flights and hotels with a focus on deals and exclusive offers. The site is powered by a travel merchant engine (TMX) and presents destinations, packages and booking flows for leisure travellers.

The experience is built around discovery and conversion — browse deals, compare options and move toward booking — typical of OTA (online travel agency) storefronts serving the Indian leisure-travel market.`,
    features: [
      "Holiday packages, flights and hotel booking",
      "Travel deals and exclusive-offer discovery",
      "TMX-powered travel merchant storefront",
      "OTA-style search and booking flow",
    ],
    category: "Travel & Booking",
    industry: "Online Travel Agency",
    attribution: "reference",
  },
  {
    url: "https://www.burhantrips.com.kw/",
    title: "BurhanTrips — Flight Booking Kuwait",
    description: `BurhanTrips is a Kuwait-based flight-booking portal focused on fare comparison — 'we compare cheap flights from more providers than anyone else'. The site lets travellers search and book flights at competitive prices.

The product centres on the flight-search experience: destination and date inputs, comparative results and a streamlined booking path, targeting price-sensitive travellers in the Kuwaiti market.`,
    features: [
      "Flight search and booking for Kuwait travellers",
      "Multi-provider fare comparison",
      "Deal-focused pricing positioning",
      "Mobile-friendly booking flow",
    ],
    category: "Travel & Booking",
    industry: "Online Travel Agency",
    attribution: "reference",
  },
  {
    url: "https://thegrafx.com/work/tripglobo/",
    title: "TripGlobo — Travel Booking Portal",
    description: `TripGlobo is a travel booking portal offering flights, buses and hotels through one unified booking flow. According to the agency case study, The Grafx designed and built the product end to end — mapping journeys, designing every screen and shipping working code — and it now handles more than 2,000 bookings a month.

The portal's design system keeps the experience consistent across transport modes: the same filter-and-price layout for flights, buses and hotels, branded loading states between searches, and interactive seat and room selection before payment.`,
    features: [
      "One booking portal for flights, buses and hotels",
      "Consistent search-and-results UX across all transport modes",
      "Seat selection and room preview before booking",
      "2,000+ bookings per month (per agency case study)",
      "End-to-end UI/UX design and development",
    ],
    category: "Travel & Booking",
    industry: "Online Travel Agency",
    attribution: "reference",
  },
  {
    url: "https://www.travelomatix.com/",
    title: "Travelomatix — Travel Portal Development",
    description: `Travelomatix is a travel-technology company specialising in travel portal development — B2C and B2B booking portals and white-label travel software. The website positions the firm as a specialist developer for companies that want to launch or upgrade travel booking platforms.

The site presents the company's development capabilities, portal solutions and engagement model for travel businesses that need custom booking engines rather than generic templates.`,
    features: [
      "B2C and B2B travel portal development",
      "White-label travel booking software",
      "Custom travel booking engine solutions",
      "Specialist travel-tech positioning",
    ],
    category: "Travel & Booking",
    industry: "Travel Technology",
    attribution: "reference",
  },
  {
    url: "https://travrun.com/",
    title: "Travrun — Flight, Hotel, Car & Holiday Booking",
    description: `Travrun is an online travel-booking platform covering flights, hotels, car hire and holiday packages. The site provides separate booking access points for each product, multi-city flight search, popular-destination discovery and newsletter-exclusive offers.

Booking management is account-light: travellers receive booking references and OTP-verified email flows rather than heavy registration, keeping the path from search to confirmation short.`,
    features: [
      "Flights, hotels, car rental and holiday packages",
      "Multi-city flight search",
      "Popular-destination discovery",
      "OTP-verified email booking management",
      "Newsletter-exclusive deals",
    ],
    category: "Travel & Booking",
    industry: "Online Travel Agency",
    attribution: "reference",
  },
  {
    url: "https://thunderdomebillards.com/",
    title: "Thunderdome Billiards — Snooker Club Dubai",
    description: `Thunderdome Billiards is the website for a premium snooker and billiards club in Dubai International City. The site is focused on conversion — driving table bookings and calls — while presenting the venue's premium positioning: professional 12-foot tournament tables, VIP rooms, happy-hour pricing (AED 25/hour) and late-night hours until 3 AM.

Built as a modern, responsive Next.js experience, the site combines venue showcase (tables, ambience, coaching) with direct booking actions so prospective players can reserve a table online or call ahead.`,
    features: [
      "Premium snooker club in Dubai International City",
      "Professional 12ft tournament tables and VIP rooms",
      "Online table booking and call-to-action flows",
      "Happy-hour pricing (AED 25/hr) and open-till-3AM positioning",
      "Responsive Next.js build focused on booking conversion",
    ],
    category: "Sports & Entertainment",
    industry: "Sports Club & Recreation",
    // LinkedIn description: modern responsive site for premium snooker club,
    // sleek UX, high conversion for bookings and calls.
    attribution: "contributed",
  },
  {
    url: "https://attivilife.com/",
    title: "ATTIVI — Performance Sports & Recovery Products",
    description: `ATTIVI is a Shopify-powered sports and recovery products brand designing pickleball, badminton, tennis and recovery gear specifically for Indian body types and playing styles. The store positions itself on performance — 'high-performance products designed for Indian athletes' — rather than generic fitness gear.

The e-commerce experience covers product discovery, sport-specific collections and direct purchase through Shopify's commerce engine, with Cloudflare providing edge performance and security.`,
    features: [
      "Pickleball, badminton, tennis and recovery product ranges",
      "Designs tailored to Indian body types and playing styles",
      "Shopify storefront with Cloudflare edge",
      "Sport-specific collections and product discovery",
    ],
    category: "E-commerce",
    industry: "Sports & Fitness Retail",
    attribution: "reference",
  },
  {
    url: "https://www.clubinvictus.com/",
    title: "Invictus Athletic Club — Gym in Bangalore",
    description: `Invictus Athletic Club is a premium gym website for its Bangalore fitness club, built around a 'limitless personal training' proposition — coaching designed for people who say they don't have time for fitness. The site sells outcomes through member transformations and a structured approach rather than equipment lists.

Key conversion elements include a free-trial offer, a 10-point nutrition guide as an educational lead magnet, and coach-led storytelling ('Ask Sandeep') that personalises the training promise. Built with Astro for fast, content-forward delivery.`,
    features: [
      "Premium personal-training gym positioning in Bangalore",
      "Limitless personal training programme concept",
      "Free-trial offer and 10-point nutrition guide",
      "Member transformation storytelling",
      "Astro-built fast content site",
    ],
    category: "Health & Fitness",
    industry: "Gym & Personal Training",
    attribution: "reference",
  },
  {
    url: "https://emergefitness.in/",
    title: "Emerge Fitness — Premium Gyms Bengaluru",
    description: `Emerge Fitness is a premium gym chain website serving four locations across Bengaluru. The site presents a consistent premium standard — world-class equipment, certified trainers and structured programming — and lowers the commitment barrier by offering day-pass visits, body-composition analysis (BCA) and direct WhatsApp booking.

The location-first structure lets visitors choose their nearest branch, view the floor, and book a day pass or consultation before committing to membership. Careers and hiring information are also surfaced on the site.`,
    features: [
      "Four premium gym locations across Bengaluru",
      "Day-pass booking and BCA (body composition analysis) consultations",
      "Certified trainers and structured programming",
      "WhatsApp-based booking and enquiries",
      "GSAP-powered motion design",
    ],
    category: "Health & Fitness",
    industry: "Gym & Fitness",
    attribution: "reference",
  },
  {
    url: "https://grabmygym.com/",
    title: "Grab My Gym — Gym Booking Marketplace India",
    description: `Grab My Gym is a marketplace platform for discovering and booking gyms across India — 'search, compare, and book 500+ verified gyms'. Unlike traditional gym websites, it aggregates listings so users can find a gym near them and pay only for what they use: hourly slots, day passes or weekly passes, with no membership commitment.

The platform emphasises trust and speed: every gym is reviewed and verified before listing, real user ratings are shown, and bookings confirm in under 60 seconds with a digital pass. Authentication is lightweight — OTP-based mobile verification — matching the casual, transactional nature of the product.`,
    features: [
      "500+ verified gyms listed across India",
      "Hourly, day-pass and weekly-pass bookings without membership",
      "OTP-based authentication and instant digital pass confirmation",
      "Ratings and reviews from real gym users",
      "Search, compare and book in under 60 seconds",
    ],
    category: "Health & Fitness",
    industry: "Fitness Marketplace",
    attribution: "reference",
  },
  {
    url: "https://www.technogym.com/",
    title: "Technogym India — Gym & Home Fitness Equipment",
    description: `Technogym is the international website of the leading fitness-equipment manufacturer, serving the Indian market. The site covers the full product range — commercial gym machines for clubs and sports centres, medical/rehabilitation equipment, and connected home-training solutions — with e-commerce purchase and quote-request flows.

For India, the experience is localized (en-IN) and supports both self-serve product browsing and B2B-style quote requests for commercial installations.`,
    features: [
      "Commercial gym equipment for clubs and sports centres",
      "Medical and rehabilitation fitness equipment",
      "Connected home-training product range",
      "E-commerce and quote-request flows",
      "India-localized storefront (en-IN)",
    ],
    category: "E-commerce",
    industry: "Fitness Equipment",
    attribution: "reference",
  },
  {
    url: "https://holysainthigh.in/",
    title: "Holy Saint High School — Admissions",
    description: `Holy Saint High School is a school website built on WordPress (Astra theme + Elementor) focused on admissions. The homepage promotes the new academic year (Admissions Open 2026–27) and presents the school's 'three pathways' learning framework alongside its 'shaping tomorrow's leaders' positioning.

The site combines an admissions call-to-action with programme information, helping parents understand the school's educational approach and begin the application process.`,
    features: [
      "Admissions intake for the 2026–27 academic year",
      "Three-pathways learning framework presentation",
      "School programme and information pages",
      "WordPress + Elementor build",
    ],
    category: "Education",
    industry: "School & K-12",
    attribution: "reference",
  },
  {
    url: "https://thebangaloreschool.in/",
    title: "The Bangalore School — Preschool Whitefield",
    description: `The Bangalore School is a preschool website for its Whitefield, Bangalore campus, offering joyful, play-based early childhood and primary education. The site introduces the school's philosophy, programmes and facilities to prospective parents researching preschools in the area.

Built on WordPress with carousel and slider components, the experience is content-led — programme highlights, school life and contact information — typical of a private preschool's parent-facing presence.`,
    features: [
      "Play-based early childhood and primary education",
      "Whitefield, Bangalore campus",
      "Programme and school-life content for parents",
      "WordPress build with slider showcases",
    ],
    category: "Education",
    industry: "Preschool & Early Childhood",
    attribution: "reference",
  },
  {
    url: "https://ambitusworldschool.com/",
    title: "Ambitus World School — Global Learning Campus",
    description: `Ambitus World School is a private school website presenting a global-learning proposition — 'wings to go places, will to go higher'. The school follows both CIE (Cambridge) and CBSE curricula and markets itself through an 'ultra-modern campus in the Silicon Valley of India' alongside values-driven pedagogy.

The site communicates curriculum breadth, campus experience and the school's emphasis on well-rounded, globally aware learners — content aimed at parents evaluating international-curriculum schooling options.`,
    features: [
      "Dual CIE (Cambridge) and CBSE curriculum",
      "Ultra-modern campus positioning",
      "Global-learning and values-driven pedagogy messaging",
      "Admissions-focused parent content",
    ],
    category: "Education",
    industry: "International School",
    attribution: "reference",
  },
  {
    url: "https://eisbangalore.edu.in/",
    title: "Ebenezer International School Bangalore — IB, IGCSE, ICSE",
    description: `Ebenezer International School (EISB) is a day-cum-boarding school website in Electronic City, Bangalore, offering IB, Cambridge IGCSE and ICSE curricula. The site presents the school as a world-class international institution with modern campus infrastructure and progressive admissions.

The experience highlights curriculum choice, boarding facilities and the school's international orientation, targeting parents seeking a full international-school experience in Bangalore.`,
    features: [
      "IB, Cambridge IGCSE and ICSE curricula",
      "Day-cum-boarding campus in Electronic City, Bangalore",
      "World-class infrastructure positioning",
      "Admissions and programme information",
    ],
    category: "Education",
    industry: "International School",
    attribution: "reference",
  },
  {
    url: "https://nexva.in/",
    title: "Nexva — College Admissions & Career Guidance",
    description: `Nexva is a college-admissions and career-guidance platform for Indian students. The site helps aspirants discover colleges, compare programmes (MBBS, MBA, B.Tech, Nursing, Pharmacy and more), track entrance exams and scholarships, and get career guidance — positioning itself as India's trusted admission resource.

Built on Next.js with Supabase as the backend, the platform combines a large college/programme directory with comparison and guidance tools, serving students and parents at the critical college-selection stage.`,
    features: [
      "College discovery and programme comparison (MBBS, MBA, B.Tech, Nursing, Pharmacy)",
      "Entrance-exam and scholarship information",
      "Career guidance resources",
      "Next.js frontend with Supabase backend",
    ],
    category: "Education & EdTech",
    industry: "College Admissions Platform",
    attribution: "reference",
  },
  {
    url: "https://www.getmycollege.com/",
    title: "GetMyCollege — Engineering, Medical & MBA Admissions",
    description: `GetMyCollege is a college-admissions portal focused on India's top engineering, medical and MBA colleges — particularly in Bangalore. The site helps aspirants explore colleges, courses, fees, cutoffs and placements to make informed admission decisions.

The platform aggregates institution data (including names like RVITM, BMSIT, DSCE and Sir MVIT in its content) into a structured discovery experience for students researching professional-degree admissions.`,
    features: [
      "Engineering, medical and MBA college discovery",
      "Course, fee, cutoff and placement information",
      "Bangalore-focused institutional coverage",
      "Next.js-powered admissions portal",
    ],
    category: "Education & EdTech",
    industry: "College Admissions Platform",
    attribution: "reference",
  },
  {
    url: "https://ncet.co.in/",
    title: "NCET — Nagarjuna College of Engineering & Technology",
    description: `Nagarjuna College of Engineering & Technology (NCET) is a Bengaluru engineering college website covering its programmes (BCA, MCA, MBA, M.Tech and more), NAAC A+ and NBA accreditations, industry collaborations and campus life.

The site highlights what differentiates the college: industry tie-ups (ServiceNow University, o9 Solutions sessions), a student innovation week where cross-branch teams ship real-world prototypes, 10 Claude-Certified Architects mentoring students on AI readiness, hackathons and active student chapters — plus a news/insights section ('NCET Pulse') and enquiry flows for admissions.`,
    features: [
      "UG/PG programmes: BCA, MCA, MBA, M.Tech and engineering disciplines",
      "NAAC A+ and NBA accreditation",
      "Industry collaborations (ServiceNow, o9 Solutions) and certification programmes",
      "Student hackathons, innovation week and AI-readiness mentoring",
      "News portal, campus-life content and admission enquiries",
    ],
    category: "Education",
    industry: "Engineering College",
    attribution: "reference",
  },
];

// ---- Existing-record updates (LinkedIn skills / supplied URLs) ----
const EXISTING_UPDATES: Record<
  string,
  {
    demoUrl?: string;
    thumbnail?: string;
    ogImage?: string;
    technologiesAdd?: string[];
    description?: string;
    tagline?: string;
    attribution?: string;
  }
> = {
  fundsindia: {
    demoUrl: "https://www.fundsindia.com/",
    attribution: "personal",
    technologiesAdd: ["Next.js", "Node.js", "MySQL", "PostgreSQL", "Motion.js"],
    tagline: "Invest with clarity — personalized mutual fund advisory and goal-based investing.",
    description: `FundsIndia is a mutual-fund investment and advisory platform helping Indian investors plan for their goals. The platform offers personalized fund recommendations from expert advisors, goal-based investment planning, and portfolio tools — backed by ₹25,000+ crore in funds managed and 17+ years of track record.

The product spans discovery (mutual fund research and comparison), advice (expert advisory), and execution (investing and tracking), serving retail investors who want guided, goal-oriented investing rather than self-directed trading.`,
  },
  "worldcast-systems": {
    attribution: "personal",
    technologiesAdd: ["Next.js", "Strapi.js", "API Development", "Amazon Web Services (AWS)", "Translation"],
  },
  capifunds: {
    demoUrl: "https://capifund.us/",
    attribution: "personal",
    ogImage: "https://capifund.us/wp-content/uploads/2026/11/capifund-social-share-1200x630-1.png",
  },
};

async function main() {
  const now = new Date().toISOString();
  const existing = await prisma.project.findMany();
  const canonSet = new Set<string>();
  for (const p of existing) {
    for (const u of [p.demoUrl, p.githubUrl, p.linkedinUrl]) {
      if (u) canonSet.add(canonUrl(u));
    }
  }
  // also canonicalize the linkedin supplied URLs so a re-run dedupes
  const report: string[] = [];
  let created = 0;
  let skipped = 0;

  for (const site of SITES) {
    const cu = canonUrl(site.url);
    const mergeSlug = (site as SiteData & { mergeSlug?: string }).mergeSlug;
    const mergeTarget = mergeSlug
      ? existing.find((p) => p.slug === mergeSlug)
      : existing.find(
          (p) =>
            [p.demoUrl, p.githubUrl, p.linkedinUrl].some((u) => u && canonUrl(u) === cu)
        );

    if (mergeTarget) {
      // merge metadata into the existing record — never clobber curated fields
      const data: Record<string, unknown> = {
        metaSourceUrl: site.url,
        metaFetchedAt: now,
        metaError: "",
        attribution: site.attribution,
      };
      if (!mergeTarget.demoUrl) data.demoUrl = site.url;
      let meta: SiteMetadata | null = null;
      try {
        meta = await fetchSiteMetadata(site.url);
      } catch {
        /* keep existing media */
      }
      if (meta) {
        const image = await resolveImage(meta);
        if (image && !mergeTarget.thumbnail) data.thumbnail = image;
        if (image && !mergeTarget.ogImage) data.ogImage = image;
        const hints = meta.techHints ?? [];
        if (hints.length) {
          const cur = new Set(
            (() => {
              try {
                const v = JSON.parse(mergeTarget.technologies);
                return Array.isArray(v) ? v.map(String) : [];
              } catch {
                return [];
              }
            })()
          );
          const merged = [...cur, ...hints.filter((t) => !cur.has(t))];
          data.technologies = JSON.stringify(merged);
        }
      }
      await prisma.project.update({ where: { id: mergeTarget.id }, data });
      report.push(`MERGED ${site.url} -> ${mergeTarget.slug}`);
      continue;
    }

    if (canonSet.has(cu)) {
      report.push(`SKIP dup ${site.url}`);
      skipped++;
      continue;
    }

    // fetch live metadata
    let meta: SiteMetadata | null = null;
    let metaError = "";
    try {
      meta = await withScreenshotFallback(await fetchSiteMetadata(site.url), true);
    } catch (e) {
      metaError = e instanceof Error ? e.message : String(e);
    }
    const image = meta ? await resolveImage(meta) : "";
    const title = site.title || meta?.title || new URL(site.url).hostname;
    let slug = slugify(title) || `project-${Date.now().toString(36)}`;
    const conflict = await prisma.project.findFirst({ where: { slug } });
    if (conflict) slug = `${slug}-${created}`;

    const tech =
      site.technologies ??
      (meta?.techHints?.length ? meta.techHints : []);

    await prisma.project.create({
      data: {
        slug,
        title,
        tagline: site.tagline || meta?.description?.slice(0, 300) || "",
        description: site.description,
        category: site.category,
        industry: site.industry,
        status: "DRAFT",
        featured: false,
        order: 100 + created,
        demoUrl: site.url,
        githubUrl: "",
        linkedinUrl: "",
        thumbnail: image,
        ogImage: image,
        technologies: JSON.stringify(tech),
        features: JSON.stringify(site.features),
        marketingServices: "[]",
        caseStudy: "",
        completionStatus: "Draft",
        source: "linkedin",
        attribution: site.attribution,
        metaSourceUrl: site.url,
        metaFetchedAt: now,
        metaError,
      },
    });
    canonSet.add(cu);
    created++;
    report.push(
      `NEW ${title} <- ${site.url} img=${image ? "yes" : "NO"} tech=${tech.length} ${metaError ? "ERR:" + metaError : ""}`
    );
  }

  // explicit updates for existing records
  for (const [slug, upd] of Object.entries(EXISTING_UPDATES)) {
    const p = await prisma.project.findUnique({ where: { slug } });
    if (!p) {
      report.push(`MISSING existing ${slug}`);
      continue;
    }
    const data: Record<string, unknown> = {
      attribution: upd.attribution ?? p.attribution,
      metaFetchedAt: now,
    };
    if (upd.demoUrl && !p.demoUrl) data.demoUrl = upd.demoUrl;
    if (upd.tagline) data.tagline = upd.tagline;
    if (upd.description) data.description = upd.description;
    if (upd.ogImage && !p.ogImage) {
      data.ogImage = upd.ogImage;
      if (!p.thumbnail) data.thumbnail = upd.ogImage;
    }
    if (upd.technologiesAdd?.length) {
      const cur = new Set(
        (() => {
          try {
            const v = JSON.parse(p.technologies);
            return Array.isArray(v) ? v.map(String) : [];
          } catch {
            return [];
          }
        })()
      );
      data.technologies = JSON.stringify([
        ...cur,
        ...upd.technologiesAdd.filter((t) => !cur.has(t)),
      ]);
    }
    await prisma.project.update({ where: { id: p.id }, data });
    report.push(`UPDATED ${slug}`);
  }

  // retroactive attribution for previously imported records
  await prisma.project.updateMany({
    where: { clientName: { not: "" } },
    data: { attribution: "client" },
  });
  await prisma.project.updateMany({
    where: { source: { in: ["github", "resume"] } },
    data: { attribution: "personal" },
  });

  console.log(report.join("\n"));
  console.log(`\ncreated=${created} skipped=${skipped}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
