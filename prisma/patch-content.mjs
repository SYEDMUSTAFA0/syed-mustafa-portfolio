// Content update: industries, marketing services, positioning settings, project industries.
// Idempotent — safe to re-run.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const industries = [
  ["E-commerce & Online Retail", "ecommerce-retail", "Online stores, product catalogs, carts and checkout experiences built for conversion.", 0],
  ["Multi-vendor Marketplaces", "multi-vendor-marketplaces", "Platforms connecting multiple sellers, buyers and service providers.", 1],
  ["Travel & Flight Booking", "travel-flight-booking", "Booking, search and reservation platforms for travel and ticketing.", 2],
  ["Education & E-learning", "education-elearning", "Course platforms, learning portals and educational websites.", 3],
  ["Booking & Reservation Systems", "booking-reservation", "Appointment, slot and reservation systems for service businesses.", 4],
  ["Banking & Financial Services", "banking-financial-services", "Dashboards, investment and portfolio platforms for fintech.", 5],
  ["Real Estate & Property", "real-estate-property", "Property listing, search and enquiry platforms.", 6],
  ["Industrial Platforms", "industrial-platforms", "Web applications for manufacturing, logistics and industrial operations.", 7],
  ["Service Business Platforms", "service-business-platforms", "Websites and portals that generate leads for service companies.", 8],
  ["Business Websites & Lead Generation", "business-websites-lead-gen", "Marketing sites and landing pages engineered to capture enquiries.", 9],
  ["Enterprise & Business Applications", "enterprise-business-apps", "Internal tools, dashboards and workflow applications.", 10],
  ["Civic & Government Services", "civic-government", "Citizen service portals and government workflow applications.", 11],
];

const marketingServices = [
  // Lead Generation
  ["Lead generation landing pages", "Design and build high-converting landing pages engineered to capture enquiries.", "Lead Generation", 0],
  ["Contact & enquiry forms", "Accessible, validated enquiry forms wired into your CRM or inbox.", "Lead Generation", 1],
  ["Lead capture forms", "Multi-step and single-step forms designed to maximise submission rates.", "Lead Generation", 2],
  ["Campaign-specific landing pages", "Tailored pages per campaign, audience or offer for message match.", "Lead Generation", 3],
  ["Form conversion optimisation", "Field reduction, UX flow and copy improvements that lift submissions.", "Lead Generation", 4],
  ["Customer enquiry workflows", "Routing, notifications and follow-up flows for incoming leads.", "Lead Generation", 5],
  ["Lead qualification flows", "Qualifying questions and scoring to separate ready buyers from browsers.", "Lead Generation", 6],
  ["Call-to-action optimisation", "Strategic CTA placement, copy and hierarchy for higher clicks.", "Lead Generation", 7],
  ["Lead funnel design", "End-to-end funnel architecture from first click to qualified lead.", "Lead Generation", 8],
  ["Tracking & measurement integration", "Form and conversion tracking so every lead is measurable.", "Lead Generation", 9],
  // E-commerce & Conversion
  ["E-commerce website development", "Full storefronts — catalogues, carts, checkout and order flows.", "E-commerce & Conversion", 10],
  ["Product catalog & category optimization", "Information architecture and merchandising that helps buyers find products.", "E-commerce & Conversion", 11],
  ["Product landing pages", "Conversion-focused product pages with strong visuals and CTAs.", "E-commerce & Conversion", 12],
  ["Shopping cart & checkout experience", "Streamlined cart and checkout flows that reduce drop-off.", "E-commerce & Conversion", 13],
  ["Sales funnel optimisation", "Journey mapping and friction removal across the purchase path.", "E-commerce & Conversion", 14],
  ["Mobile shopping optimization", "Fast, thumb-friendly mobile commerce experiences.", "E-commerce & Conversion", 15],
  ["Promotional landing pages", "Campaign and offer pages built for traffic spikes and launches.", "E-commerce & Conversion", 16],
  ["Conversion tracking integration", "Purchase and key-event tracking wired into analytics.", "E-commerce & Conversion", 17],
  // Paid Advertising
  ["Meta Ads (Facebook & Instagram)", "Campaign landing pages and lead forms built for Meta ad traffic.", "Paid Advertising", 18],
  ["Google Ads landing pages", "Message-matched landing pages for search and Performance Max campaigns.", "Paid Advertising", 19],
  ["Lead form campaigns", "Landing experiences designed for lead-form and click-to-call campaigns.", "Paid Advertising", 20],
  ["Programmatic advertising", "Ad-tech ready pages and tracking for programmatic buys.", "Paid Advertising", 21],
  ["Campaign tracking", "UTM handling and conversion events aligned to ad platforms.", "Paid Advertising", 22],
  ["Ad-to-landing-page consistency", "Design continuity between ad creative and destination page.", "Paid Advertising", 23],
  ["Marketing funnel implementation", "Full-funnel page sets that nurture click to customer.", "Paid Advertising", 24],
  // SEO & Organic Growth
  ["Technical SEO", "Site speed, indexability, canonicals and crawl architecture.", "SEO & Organic Growth", 25],
  ["On-page SEO", "Keyword-aware content structure, headings and metadata.", "SEO & Organic Growth", 26],
  ["Programmatic SEO", "Scalable page templates for thousands of search-led pages.", "SEO & Organic Growth", 27],
  ["Local SEO", "Location pages, NAP consistency and local schema markup.", "SEO & Organic Growth", 28],
  ["Schema markup", "Structured data (JSON-LD) for rich results and entity clarity.", "SEO & Organic Growth", 29],
  ["XML sitemaps", "Auto-generated, always-current sitemaps for search engines.", "SEO & Organic Growth", 30],
  ["Search-friendly architecture", "URL structure, internal linking and crawlable layouts.", "SEO & Organic Growth", 31],
  ["SEO metadata", "Titles, descriptions and social tags tuned per page.", "SEO & Organic Growth", 32],
  ["Location-based landing pages", "Geo-targeted pages for local and regional searches.", "SEO & Organic Growth", 33],
  ["Content structure optimization", "Semantic HTML and content hierarchy search engines reward.", "SEO & Organic Growth", 34],
  // Analytics & Tracking
  ["Google Analytics integration", "GA4 setup with key events and audience signals.", "Analytics & Tracking", 35],
  ["Google Tag Manager", "GTM containers for marketing tags without redeploys.", "Analytics & Tracking", 36],
  ["Conversion event tracking", "Sign-ups, purchases and enquiries tracked as conversions.", "Analytics & Tracking", 37],
  ["Form submission tracking", "Every form submit captured with context and source.", "Analytics & Tracking", 38],
  ["Campaign tracking", "UTM capture and campaign attribution across the funnel.", "Analytics & Tracking", 39],
  ["E-commerce event tracking", "View-item, add-to-cart and purchase events for retail.", "Analytics & Tracking", 40],
  ["Marketing performance measurement", "Dashboards-ready event data to measure marketing ROI.", "Analytics & Tracking", 41],
];

const settingsUpdates = {
  site_title: "Full Stack Developer | Creative UI Engineer | Digital Growth Specialist",
  tagline: "Building Digital Experiences That Move Businesses Forward.",
  hero_subtitle:
    "I'm Syed Mustafa — a Full Stack Developer and Creative UI Engineer with 100+ projects across industries, building modern web applications, high-converting digital experiences and growth-focused marketing solutions.",
  seo_title: "Syed Mustafa — Full Stack Developer | Creative UI Engineer | Digital Growth",
  seo_description:
    "Portfolio of Syed Mustafa — Full Stack Developer and Creative UI Engineer in Bangalore. 100+ projects across e-commerce, fintech, travel, real estate and more, plus digital marketing and growth expertise.",
  expertise_title: "What I Build",
  expertise_subtitle:
    "Full-stack product engineering, conversion-focused interfaces and digital growth systems — from first sketch to production.",
  projects_heading_kicker: "Selected work",
  projects_count_label: "100+",
};

// project slug -> industry name
const projectIndustries = {
  "fundsindia": "Banking & Financial Services",
  "worldcast-systems": "Enterprise & Business Applications",
  "flight-booking-platform": "Travel & Flight Booking",
  "capifunds": "Business Websites & Lead Generation",
  "strikegrid": "Enterprise & Business Applications",
  "seva-flow-karnataka": "Civic & Government Services",
  "nfs-trade-course-website": "Education & E-learning",
  "movie-search-app": "Enterprise & Business Applications",
  "pos-billing-software": "Enterprise & Business Applications",
  "product-management-app": "Enterprise & Business Applications",
  "home-loan-system": "Banking & Financial Services",
  "spam-email-prediction": "Enterprise & Business Applications",
  "carbook": "Service Business Platforms",
  "amaze-ecommerce": "E-commerce & Online Retail",
  "graphifyjs": "Enterprise & Business Applications",
  "ll-flight": "Travel & Flight Booking",
  "owlcarousel-source": "Enterprise & Business Applications",
};

async function main() {
  for (const [name, slug, description, order] of industries) {
    await prisma.industry.upsert({
      where: { slug },
      update: { name, description, order },
      create: { name, slug, description, order },
    });
  }
  console.log(`Industries: ${industries.length}`);

  // Marketing services: upsert by name+category
  for (const [name, description, category, order] of marketingServices) {
    const existing = await prisma.marketingService.findFirst({ where: { name, category } });
    if (existing) {
      await prisma.marketingService.update({ where: { id: existing.id }, data: { description, order } });
    } else {
      await prisma.marketingService.create({ data: { name, description, category, order } });
    }
  }
  console.log(`Marketing services: ${marketingServices.length}`);

  for (const [key, value] of Object.entries(settingsUpdates)) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  console.log("Settings updated.");

  for (const [slug, industry] of Object.entries(projectIndustries)) {
    await prisma.project.updateMany({ where: { slug }, data: { industry } });
  }
  console.log("Project industries set.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
