// Enrich projects with real website metadata: OG images, full descriptions,
// features, technologies — all grounded in fetched page content.
// Run: npx tsx scripts/enrich-projects.ts
import { PrismaClient } from "@prisma/client";
import { fetchSiteMetadata, withScreenshotFallback, type SiteMetadata } from "../lib/import-meta";
import { slugify } from "../lib/utils";

const prisma = new PrismaClient();

const BAD_IMAGE_HOST = /(\.example|\.invalid|\.test|\.localhost|pizzagalleria\.example)$/i;

interface Enrich {
  title?: string;
  tagline: string;
  description: string;
  features: string[];
  category: string;
  industry: string;
  technologies: string[];
}

// Content verified against live page copy / extracted bundle text (scripts/site-audit.json, scripts/spa-*.txt)
const WEBSITE_PROJECTS: Record<string, Enrich> = {
  "urbanfit-real-fashion-your-way-mx60s0u80": {
    tagline: "A 3D fashion storefront where shoppers build and preview complete outfits on a model before buying.",
    description: `URBANFIT is an interactive fashion e-commerce experience that lets shoppers configure a look on a 3D model before purchase. Instead of browsing static product photos, customers choose garments, colours and fits and see the complete outfit rendered on an avatar in real time — rotating 360 degrees, zooming and pinching to inspect details.

The storefront addresses a common gap in online fashion retail: uncertainty about how separate pieces work together. By letting users assemble a look — from classic white tees and oversized drops to denim truckers, cargo pants, kurtas, dresses, footwear and accessories — the site turns product discovery into a styling session.

Built as a fast single-page application with a component-driven catalogue, the experience includes garment thumbnails, fit and colour controls, a camera view switcher, saved looks, cart and checkout flow, with free shipping above ₹999, 7-day easy returns and secure payments.`,
    features: [
      "3D model outfit builder — pick garments, fit and colour and preview the look on an avatar",
      "360° rotate and pinch-to-zoom garment inspection",
      "Curated catalogue: tees, jeans, jackets, kurtas, dresses, footwear and accessories",
      "Camera view switcher (front, three-quarter, side, back) and saved looks",
      "Cart with free shipping above ₹999, 7-day returns and secure payments",
    ],
    category: "E-commerce",
    industry: "Fashion & Apparel",
    technologies: ["React", "Vite", "Tailwind CSS"],
  },
  "aiskinscan-ai-skin-analysis-dermatology-screening-mx60svcp10": {
    tagline: "Free AI skin analysis from a single selfie — five concerns scored region-by-region in about 30 seconds.",
    description: `AISkinScan is a browser-based dermatology screening tool that analyses facial skin from a single selfie. Using facial landmark mapping (468 facial points), it scores five key concerns — acne, pigmentation, wrinkles, dryness and dark circles — region by region on a 0–100 scale and returns a detailed report in roughly 30 seconds.

The platform is designed for consumers who want an objective first look at their skin without an in-person visit. Alongside the automated analysis it offers a downloadable report and an option to consult a real dermatologist, positioning the AI as a screening aid rather than a diagnosis.

The experience emphasises trust and transparency: results are explained per concern, the mapping shows exactly where issues were detected, and the copy is explicit that the tool complements — not replaces — professional medical advice.`,
    features: [
      "Single-selfie AI skin analysis with 468-point facial mapping",
      "Five concerns scored 0–100: acne, pigmentation, wrinkles, dryness, dark circles",
      "Region-by-region results with downloadable report",
      "Optional consultation with a real dermatologist",
      "Explicit medical-disclaimer positioning as a screening aid",
    ],
    category: "HealthTech",
    industry: "Healthcare & Wellness",
    technologies: ["Next.js"],
  },
  "worksathi-free-online-pdf-document-tools-mx60str89": {
    tagline: "A suite of free browser-based PDF and document tools — convert, compress, merge, split, edit and sign.",
    description: `WorkSathi is a free online toolkit for PDF and document tasks that normally require paid software or signup walls. Users can convert, compress, merge, split and protect PDFs, edit PDF text directly in the browser, add signatures, and use photo and form tools for online paperwork — all without an account.

A standout capability is in-browser PDF text editing: users open a file, click any text element to change it, add new text or white out unwanted content, and download the edited result — with nothing uploaded until download. The suite also includes a video-to-clips tool that turns long recordings into ready-to-post clips.

Privacy is a core design decision: uploads are encrypted and deleted within an hour, and the marketing emphasises that files never leave the user's control unnecessarily.`,
    features: [
      "Convert, compress, merge, split and protect PDFs online",
      "In-browser PDF text editing — click text to modify, no upload until download",
      "E-signature and photo tools for online forms",
      "Video-to-clips converter producing ZIP downloads",
      "Encrypted uploads auto-deleted within an hour; no signup required",
    ],
    category: "Productivity",
    industry: "Document Tools & SaaS",
    technologies: ["Next.js"],
  },
  "digital-wedding-invitation-website-invitecraze-mx60srnn8": {
    tagline: "Turn a wedding invitation into a living website — animations, countdown, events, RSVP and music in minutes.",
    description: `InviteCraze replaces the static invitation card with a full interactive wedding invitation website. Couples pick from 138 designs, add names, photos, events and venue details, and share a single WhatsApp link with every guest — no app install required.

Each invitation ships as a complete micro-site: an opening animation, live countdown to the wedding, schedule of events (engagement, ring ceremony, nikah/nikaham, reception and more), photo gallery, venue details with maps, RSVP collection and background music. Designs are browsable full-screen before signing up.

The product follows a freemium model — building the invitation is free, and couples pay once to unlock their chosen premium template. The result is a shareable, trackable invitation that keeps guests engaged rather than a PDF that gets lost in a chat thread.`,
    features: [
      "138 invitation designs with live full-screen preview, no signup to browse",
      "Opening animation, countdown timer, event schedule and photo gallery",
      "Venue details, maps integration and RSVP collection",
      "Background music and personalised wording per event",
      "One WhatsApp link reaches every guest; free to build, pay once for template",
    ],
    category: "Events & Invitations",
    industry: "Events & Celebrations",
    technologies: ["Next.js"],
  },
  "m3m-jewel-mg-road-sector-25-gurugram-mx60sk8x7": {
    tagline: "A cinematic showcase site for M3M Jewel — six levels of retail, dining, wellness and entertainment on MG Road.",
    description: `This is a dedicated marketing website for M3M Jewel, a premium commercial destination on MG Road, Sector 25, Gurugram, developed by M/s Lekh Buildtech Private Limited. The site presents the project as six levels of experiential luxury combining retail, dining, wellness and entertainment behind an 85-metre-wide frontage.

Rather than a brochure page, the experience reads like an architectural dossier: it explains the single uninterrupted elevation, the curved roofline silhouette, multi-tiered access points that distribute footfall across all six levels, and the programme mix — flagship retail, restaurants and cafés, wellness spaces, entertainment and open-air gathering areas. Positioning copy references neighbouring hubs like NH-8, Cyber City and the Mumbai Expressway.

The site is transparent about what it is — a project showcase with architectural renderings labelled as representative — and routes serious enquiries (pricing, unit sizes, availability) to the sales team rather than publishing unverified figures.`,
    features: [
      "Cinematic project showcase for a six-level commercial destination",
      "Retail, dining, wellness and entertainment programme presentation",
      "Architectural storytelling: 85m frontage, curved roofline, multi-tier access",
      "Location context vs NH-8, Cyber City, Aero City and Mumbai Expressway",
      "Enquiry-first model — pricing and availability handled by the sales team",
    ],
    category: "Real Estate",
    industry: "Commercial Property",
    technologies: ["Vite", "React", "GSAP"],
  },
  "cake-desire-premium-custom-cakes-celebration-cakes-mx60sizt6": {
    tagline: "Premium custom cakes with a live 3D designer — design, preview and order celebration cakes across 8 Gurugram outlets.",
    description: `Cake Desire is a premium bakery brand website for custom celebration cakes, serving customers through 8 outlets across Gurugram. The centrepiece is an interactive 3D cake designer: customers choose a cake shape, flavour, icing, toppings and a personalised message, then preview the finished design before ordering — with extras like candles, macarons, roses and a custom plaque.

The catalogue covers signature flavours such as Belgian chocolate layer cake, red velvet with cream cheese frosting, and strawberry bliss, alongside tiered wedding and anniversary cakes. The site reinforces quality through craft messaging — 'handcrafted with love, made fresh, baked daily' — and backs it with real customer testimonials and named store locations with addresses.

Conversion is supported by an email-capture newsletter and location-aware outlet browsing, while rich scroll animations (GSAP) give the brand a premium, motion-driven feel consistent with a luxury bakery.`,
    features: [
      "Live 3D cake designer — shape, flavour, icing, toppings and custom message with preview",
      "Signature flavours: Belgian chocolate, red velvet, strawberry and more",
      "8 store outlets across Gurugram with addresses and landmark directions",
      "Customer testimonials and occasion-based collections (birthday, wedding, anniversary)",
      "Newsletter capture and rich GSAP-powered scroll animations",
    ],
    category: "Food & Beverage",
    industry: "Bakery & Sweets",
    technologies: ["Vite", "React", "GSAP", "Tailwind CSS"],
  },
  "lyallpur-sweets-a-legacy-of-taste-since-1975-mx60si3w5": {
    tagline: "A heritage Indian sweets brand site — traditional recipes, pure desi ghee and worldwide shipping since 1975.",
    description: `Lyallpur Sweets is the digital storefront for a Ludhiana-based Indian sweets, namkeen, gachak and bakery brand founded in 1975. The site tells a heritage story — 'a legacy passed through generations', 'time-honoured methods written in our family's own hand' — while functioning as a full e-commerce experience for gifting and ordering.

The catalogue is organised around the brand's signature categories: traditional Indian sweets, namkeen and gachak snacks, bakery items and gift boxes. Messaging emphasises authenticity — 'never vanaspati, never shortcuts', pure desi ghee — and the site supports practical concerns like free shipping on orders above ₹1,499 and worldwide delivery.

Built on Next.js, the storefront combines editorial heritage storytelling (the art of gachak, signature sweets, gift-box builder) with commerce features that let customers create custom gift boxes and order for occasions.`,
    features: [
      "Full e-commerce storefront for sweets, namkeen, gachak, bakery and gifting",
      "Custom gift-box builder for occasions",
      "Free shipping above ₹1,499 and worldwide delivery",
      "Heritage storytelling: recipes and methods passed through generations since 1975",
      "Emphasis on pure desi ghee and traditional recipes",
    ],
    category: "E-commerce",
    industry: "Food & Sweets",
    technologies: ["Next.js"],
  },
  "sign-in-wevanta-crm-mx60sg894": {
    title: "Wevanta CRM",
    tagline: "Wevanta CRM — leads, sales and customers in one workspace with pipeline follow-ups built in.",
    description: `Wevanta CRM is a business CRM platform focused on the day-to-day reality of small sales teams: capturing leads, running a sales pipeline, following up on time and seeing what every deal is worth — in one place.

The public-facing experience is an invite-only workspace: access is granted through links shared inside an organisation, which keeps the tool focused on teams rather than open self-signup. Once inside, the pitch is straightforward — no lead falls through the cracks because the next action is surfaced before it is forgotten.

As a client-facing product site, the login page doubles as the product's front door, using minimal copy — 'Manage Leads, Sales & Customers in One Platform' — and session-aware messaging that returns users to where they were after signing back in.`,
    features: [
      "Lead capture and sales pipeline management in one workspace",
      "Follow-up tracking so no deal stalls unnoticed",
      "Deal-value visibility across the pipeline",
      "Invite-only team access model",
      "Session-aware sign-in returning users to their last page",
    ],
    category: "Business Tool",
    industry: "CRM & Sales",
    technologies: ["Next.js"],
  },
  "prakshify-led-light-repair-interior-lighting-in-gurugram-mx60sabb3": {
    tagline: "A service-business website for LED light repair and interior lighting solutions in Gurugram.",
    description: `Prakshify is the website for a Gurugram-based lighting services business specialising in COB and LED light repairs and interior lighting installations. The site is structured around real customer problems: faulty COB spotlights, flickering LED panels, dead downlights, damaged strip-light sections and driver/power-supply issues.

Each service is presented as an enquiry path rather than a static listing — for example, customers can describe illumination or flickering symptoms, share their COB spotlight model, and upload a photo of the faulty unit (JPG/PNG/WebP up to 5 MB) through a dedicated repair enquiry form. The FAQ section answers practical questions about repair feasibility, cost determination and which light types are supported.

Beyond repairs, the site covers design-led work — cove and false-ceiling lighting, architectural linear lighting, and residential/commercial lighting projects for homes, offices, shops and showrooms — positioning Prakshify as both a fix-it service and a lighting design partner.`,
    features: [
      "COB spotlight, LED bulb/panel/downlight and strip-light repair enquiries",
      "Photo-upload repair form (up to 5 MB) for initial assessment",
      "Driver and power-supply diagnostics guidance",
      "Interior lighting design: cove, false-ceiling and architectural linear lighting",
      "Commercial lighting projects for offices, shops and showrooms with quote requests",
    ],
    category: "Local Business",
    industry: "Home Services & Lighting",
    technologies: ["Vite", "React", "Tailwind CSS"],
  },
  "saffron-house-modern-indian-fine-dining-mx60s46w2": {
    tagline: "A cinematic fine-dining website for modern Indian cuisine — heritage recipes, live kitchen and reservations.",
    description: `Saffron House is a modern Indian fine-dining restaurant website that treats the menu as editorial content. Dishes are described with culinary detail — tandoor-charred chicken in San Marzano tomato reduction with Kashmiri saffron, 12-hour lamb shank with 32 potli spices, clay-oven kulcha, and a dessert menu spanning saffron gelato falooda to rose & cardamom tres leches.

The experience sells the room as much as the food: a 12-seat private dining room with dedicated sommelier, an open theatrical kitchen showcasing live charcoal cooking, al fresco evening dining with firepits, hand-carved sandstone arches and oud ambience. A seven-course royal-kitchens-inspired tasting menu with curated pairings is highlighted as the signature experience.

The site supports the full guest journey — ambience storytelling, detailed menus for each course category (starters, mains, breads, desserts, cocktails and zero-proof drinks), reservation requests by message, and guest testimonials — with WebGL/Three.js-powered visuals giving the brand a premium, dimensional feel.`,
    features: [
      "Detailed modern-Indian menu: starters, mains, breads, desserts and cocktails",
      "Seven-course tasting menu with curated wine and tea pairings",
      "12-seat private dining room and open theatrical kitchen",
      "Al fresco firepit dining and zero-proof botanical cocktails",
      "Reservation requests and guest testimonials",
    ],
    category: "Hospitality",
    industry: "Restaurant & Fine Dining",
    technologies: ["Vite", "React", "Three.js", "Tailwind CSS"],
  },
  "pizza-galleria-premium-pizza-in-sector-84-gurugram-mx60s26l1": {
    tagline: "A premium pizza restaurant website — wood-fired, 100% veg, handcrafted pies at Elan Miracle, Sector 84.",
    description: `Pizza Galleria is the website for a premium pizza restaurant at Elan Miracle, Sector 84, Gurugram, positioning itself around craft and freshness — 'India's first 100% veg pizza chain' is its headline claim, with hand-stretched dough rested daily, sun-ripened tomatoes, house-blend sauce and vegetables cut every morning, never frozen.

The menu centres on handcrafted pizzas across classic favourites and bolder flavours, with vegetarian signatures like spicy paneer with capsicum and red onion. The site sells the dining room as an experience — booth seating, warm pendant lighting and a visible wood-fired oven — with photography and video of the space reinforcing the 'cozy vibes' positioning.

Built as a motion-rich single-page experience (GSAP animations, Lenis smooth scrolling), the site guides visitors from brand story to menu to location, closing with the Elan Miracle address and an invitation to visit.`,
    features: [
      "Wood-fired, handcrafted 100% vegetarian pizza menu",
      "Fresh-daily ingredients: hand-stretched dough, house sauce, never-frozen produce",
      "Restaurant showcase — dining room, booths and open pizza oven visuals",
      "Location and visit information for Elan Miracle, Sector 84, Gurugram",
      "Motion-rich storytelling with GSAP animations and Lenis smooth scroll",
    ],
    category: "Food & Beverage",
    industry: "Restaurant & Pizza",
    technologies: ["Vite", "React", "GSAP", "Lenis"],
  },
};

function isBogusImage(url: string): boolean {
  if (!url) return true;
  try {
    const h = new URL(url).hostname;
    return BAD_IMAGE_HOST.test(h) || h.endsWith(".example");
  } catch {
    return true;
  }
}

async function resolveImage(meta: SiteMetadata): Promise<string> {
  const shot = await withScreenshotFallback(meta, true);
  const candidates = [meta.image, shot.image].filter(Boolean);
  for (const c of candidates) {
    if (!isBogusImage(c)) return c;
  }
  // last resort: screenshot service URL for the real page (not the bogus og:url)
  try {
    const u = new URL(meta.requestedUrl);
    return `https://image.thum.io/get/width/1200/crop/800/${u.origin}${u.pathname}`;
  } catch {
    return "";
  }
}

async function main() {
  const now = new Date().toISOString();
  let updated = 0;
  const report: string[] = [];

  for (const [slug, e] of Object.entries(WEBSITE_PROJECTS)) {
    const project = await prisma.project.findUnique({ where: { slug } });
    if (!project) {
      report.push(`MISSING project for slug ${slug}`);
      continue;
    }
    const url = project.demoUrl;
    let meta: SiteMetadata | null = null;
    let metaError = "";
    if (/^https?:\/\//i.test(url)) {
      try {
        meta = await fetchSiteMetadata(url);
      } catch (err) {
        metaError = err instanceof Error ? err.message : String(err);
      }
    } else {
      metaError = "No demo URL";
    }

    const image = meta ? await resolveImage(meta) : project.thumbnail || project.ogImage;
    let newSlug = project.slug;
    if (e.title) {
      const wanted = slugify(e.title);
      const conflict = await prisma.project.findFirst({
        where: { slug: wanted, id: { not: project.id } },
      });
      if (!conflict) newSlug = wanted;
    }
    const data = {
      slug: newSlug,
      ...(e.title ? { title: e.title } : {}),
      tagline: e.tagline,
      description: e.description,
      features: JSON.stringify(e.features),
      category: e.category,
      industry: e.industry,
      technologies: JSON.stringify(e.technologies),
      thumbnail: image,
      ogImage: image,
      status: "PUBLISHED",
      metaSourceUrl: url,
      metaFetchedAt: now,
      metaError,
    };
    await prisma.project.update({ where: { id: project.id }, data });
    updated++;
    report.push(
      `${slug}: img=${image.slice(0, 80)}${metaError ? ` ERROR=${metaError}` : ""}`
    );
  }

  console.log(report.join("\n"));
  console.log(`\nWebsite projects enriched: ${updated}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
