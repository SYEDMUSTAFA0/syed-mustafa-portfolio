// Server-side metadata fetching for the project importer.
// - Only public http(s) URLs; private/loopback/link-local targets are rejected (SSRF guard).
// - Manual redirect following with re-validation on every hop.
// - Hard timeout and capped HTML read.
// - Short in-memory cache so repeat previews don't refetch.

import { promises as dns } from "node:dns";
import net from "node:net";

const FETCH_TIMEOUT_MS = 8_000;
const MAX_HTML_BYTES = 512 * 1024;
const MAX_REDIRECTS = 5;
const CACHE_TTL_MS = 10 * 60 * 1000;
const USER_AGENT =
  "Mozilla/5.0 (compatible; syedmustafa-portfolio-importer/1.0; +https://syedmustafa.vercel.app)";

export interface SiteMetadata {
  requestedUrl: string;
  finalUrl: string;
  title: string;
  description: string;
  /** og:image (absolute) or screenshot-service URL when requested */
  image: string;
  /** "og" | "twitter" | "screenshot" | "" */
  imageSource: string;
  siteName: string;
  warnings: string[];
  /** Visible h1–h3 texts found on the page (max 12) */
  headings: string[];
  /** First meaningful paragraph texts (max 8, ~600 chars each) */
  paragraphs: string[];
  /** <meta name="generator"> value, if present */
  generator: string;
  /** Technology signatures detected in markup/headers (verified only) */
  techHints: string[];
  /** Page <html lang> if present */
  lang: string;
}

export class UnsafeUrlError extends Error {}
export class FetchFailedError extends Error {}

// ---------- SSRF guard ----------

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  return (
    a === 0 || // 0.0.0.0/8
    a === 10 || // 10/8
    a === 127 || // loopback
    (a === 169 && b === 254) || // link-local / cloud metadata
    (a === 172 && b >= 16 && b <= 31) || // 172.16/12
    (a === 192 && b === 168) || // 192.168/16
    (a === 100 && b >= 64 && b <= 127) || // CGNAT
    a >= 224 // multicast / reserved
  );
}

function isPrivateIPv6(ip: string): boolean {
  const n = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (n === "::" || n === "::1") return true;
  if (n.startsWith("::ffff:")) {
    const mapped = n.slice(7);
    if (net.isIPv4(mapped)) return isPrivateIPv4(mapped);
  }
  return (
    n.startsWith("fe80") || // link-local
    n.startsWith("fc") || // unique local fc00::/7
    n.startsWith("fd") ||
    n.startsWith("ff") // multicast
  );
}

function isBlockedHostname(host: string): boolean {
  const h = host.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (h.endsWith(".local") || h.endsWith(".internal") || h.endsWith(".lan")) return true;
  if (h === "metadata.google.internal" || h === "instance-data") return true;
  return false;
}

async function assertPublicHttpUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError("Invalid URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("Only http:// and https:// URLs are allowed.");
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("URLs with embedded credentials are not allowed.");
  }
  const host = url.hostname.toLowerCase();
  if (isBlockedHostname(host)) throw new UnsafeUrlError("That host is not allowed.");

  // Literal IP?
  if (net.isIP(host)) {
    if ((net.isIPv4(host) && isPrivateIPv4(host)) || (net.isIPv6(host) && isPrivateIPv6(host))) {
      throw new UnsafeUrlError("Private/internal addresses are not allowed.");
    }
    return url;
  }

  // Resolve DNS and require every answer to be public.
  let addrs: { address: string }[];
  try {
    addrs = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new UnsafeUrlError("Could not resolve hostname.");
  }
  if (!addrs.length) throw new UnsafeUrlError("Could not resolve hostname.");
  for (const { address } of addrs) {
    const v4 = net.isIPv4(address);
    if (v4 ? isPrivateIPv4(address) : isPrivateIPv6(address)) {
      throw new UnsafeUrlError("Host resolves to a private/internal address.");
    }
  }
  return url;
}

// ---------- Fetch with timeout, redirect re-validation, capped body ----------

async function fetchPublic(
  startUrl: string
): Promise<{ res: Response; finalUrl: string }> {
  let current = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const url = await assertPublicHttpUrl(current);
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
          "Accept-Language": "en-US,en;q=0.8",
        },
      });
    } catch (e) {
      throw new FetchFailedError(
        e instanceof Error && e.name === "TimeoutError"
          ? "Request timed out."
          : "Could not reach that URL."
      );
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new FetchFailedError(`Redirect without location (${res.status}).`);
      current = new URL(loc, url).toString();
      continue;
    }
    return { res, finalUrl: url.toString() };
  }
  throw new FetchFailedError("Too many redirects.");
}

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        chunks.push(value);
        if (total >= maxBytes) break;
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
  const buf = new Uint8Array(Math.min(total, maxBytes));
  let off = 0;
  for (const c of chunks) {
    const take = Math.min(c.byteLength, buf.byteLength - off);
    buf.set(c.subarray(0, take), off);
    off += take;
    if (off >= buf.byteLength) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}

// ---------- OG / meta extraction ----------

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

function metaContent(html: string, keys: string[]): string {
  // keys like "og:title", "twitter:image", "name=description"
  for (const key of keys) {
    const patterns = [
      new RegExp(`<meta[^>]+property=["']${escapeRe(key)}["'][^>]+content=["']([^"']*)["']`, "i"),
      new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+property=["']${escapeRe(key)}["']`, "i"),
      new RegExp(`<meta[^>]+name=["']${escapeRe(key)}["'][^>]+content=["']([^"']*)["']`, "i"),
      new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${escapeRe(key)}["']`, "i"),
    ];
    for (const re of patterns) {
      const m = html.match(re);
      if (m?.[1]) return decodeEntities(m[1].trim());
    }
  }
  return "";
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function titleTag(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m?.[1] ? decodeEntities(m[1].replace(/\s+/g, " ").trim()) : "";
}

// ---------- Visible content extraction ----------

function stripNoise(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
}

function extractTags(html: string, tag: string, max: number): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && out.length < max) {
    const text = decodeEntities(
      m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    );
    if (text.length >= 3) out.push(text.slice(0, 600));
  }
  return out;
}

function extractParagraphs(html: string, max: number): string[] {
  const out: string[] = [];
  for (const p of extractTags(html, "p", max * 3)) {
    if (p.length >= 40 && p.length <= 600 && !out.includes(p)) out.push(p);
    if (out.length >= max) break;
  }
  return out;
}

function htmlLang(html: string): string {
  const m = html.match(/<html[^>]+lang=["']([^"']+)["']/i);
  return m?.[1] ?? "";
}

// ---------- Tech signature detection (only verified markers) ----------

const TECH_SIGNATURES: [RegExp, string][] = [
  [/_next\/static|__NEXT_DATA__|\/_next\//i, "Next.js"],
  [/wp-content|wp-includes|wp-json|wp-emoji/i, "WordPress"],
  [/data-reactroot|__react|react-dom|react\.production|react@/i, "React"],
  [/__vue__|data-v-[0-9a-f]{6,}|vue\.runtime|vue\.global/i, "Vue.js"],
  [/ng-version|_ngcontent|_nghost|angular(?:\.min)?\.js|zone\.js/i, "Angular"],
  [/astro-island|\/_astro\/|data-astro-cid/i, "Astro"],
  [/svelte/i, "Svelte"],
  [/webflow/i, "Webflow"],
  [/wixstatic|wix\.com|X-Wix/i, "Wix"],
  [/cdn\.shopify|Shopify\.theme/i, "Shopify"],
  [/three\.(module|min)\.js|three@0\.|unpkg\.com\/three|jspm\.dev\/three/i, "Three.js"],
  [/gsap/i, "GSAP"],
  [/bootstrap(\.min)?\.(css|js)|bootstrap@/i, "Bootstrap"],
  [/jquery[-.](min\.)?[0-9]|jquery\.min\.js|jquery@/i, "jQuery"],
  [/laravel_session|csrf-token["']?\s*content=["'][^"']*laravel/i, "Laravel"],
  [/csrfmiddlewaretoken|django/i, "Django"],
  [/csrf-param|data-turbo|rails-ujs/i, "Ruby on Rails"],
  [/vite\/|\/assets\/index-[\w-]+\.js|@vitejs/i, "Vite"],
  [/vercel\.live|\/_vercel\//i, "Vercel"],
  [/netlify/i, "Netlify"],
  [/framer\.com|framerusercontent/i, "Framer"],
  [/squarespace/i, "Squarespace"],
  [/hubspot|hs-scripts/i, "HubSpot"],
  [/stripe\.com\/v\d|js\.stripe\.com/i, "Stripe"],
  [/clerk\.|clerk\.js/i, "Clerk"],
  [/firebase|firebaseapp/i, "Firebase"],
  [/supabase/i, "Supabase"],
  [/algolia/i, "Algolia"],
  [/mapbox/i, "Mapbox"],
  [/leaflet/i, "Leaflet"],
  [/swiper/i, "Swiper"],
  [/slick/i, "Slick Carousel"],
  [/lenis/i, "Lenis"],
];

function detectTech(html: string, headers: Headers): string[] {
  const found = new Set<string>();
  const haystack = html.slice(0, 400_000);
  for (const [re, name] of TECH_SIGNATURES) {
    if (re.test(haystack)) found.add(name);
  }
  const poweredBy = headers.get("x-powered-by")?.toLowerCase() ?? "";
  const server = headers.get("server")?.toLowerCase() ?? "";
  if (/php/.test(poweredBy)) found.add("PHP");
  if (/express/.test(poweredBy)) found.add("Node.js / Express");
  if (/next/.test(poweredBy)) found.add("Next.js");
  if (/cloudflare/.test(server)) found.add("Cloudflare");
  // common meta generator names
  const gen = metaContent(html, ["generator"]).toLowerCase();
  if (gen.includes("wordpress")) found.add("WordPress");
  if (gen.includes("wix")) found.add("Wix");
  if (gen.includes("squarespace")) found.add("Squarespace");
  return [...found].sort();
}

function absoluteUrl(maybe: string, base: string): string {
  if (!maybe) return "";
  try {
    return new URL(maybe, base).toString();
  } catch {
    return "";
  }
}

// ---------- Cache ----------

const cache = new Map<string, { at: number; value: SiteMetadata }>();

function cacheGet(key: string): SiteMetadata | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}
function cacheSet(key: string, value: SiteMetadata) {
  if (cache.size > 200) cache.clear();
  cache.set(key, { at: Date.now(), value });
}

// ---------- Screenshot fallback (external service) ----------

async function screenshotUrl(pageUrl: string): Promise<string> {
  // Microlink screenshot API — returns a hosted screenshot image URL.
  try {
    const api = `https://api.microlink.io/?url=${encodeURIComponent(pageUrl)}&screenshot=true&meta=false&embed=screenshot.url`;
    const res = await fetch(api, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { "User-Agent": USER_AGENT },
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: { screenshot?: { url?: string } } };
      const url = json?.data?.screenshot?.url;
      if (typeof url === "string" && url.startsWith("https://")) return url;
    }
  } catch {
    // fall through
  }
  // thum.io renders on demand — the URL itself is the image.
  return `https://image.thum.io/get/width/1200/crop/800/${pageUrl}`;
}

// ---------- Public API ----------

export async function fetchSiteMetadata(inputUrl: string): Promise<SiteMetadata> {
  const trimmed = inputUrl.trim();
  const key = trimmed.toLowerCase();
  const hit = cacheGet(key);
  if (hit) return hit;

  const warnings: string[] = [];
  const { res, finalUrl } = await fetchPublic(trimmed);
  const contentType = res.headers.get("content-type") ?? "";
  if (!res.ok) {
    throw new FetchFailedError(`The site responded with HTTP ${res.status}.`);
  }
  if (!/text\/html|application\/xhtml/.test(contentType)) {
    throw new FetchFailedError(`Not an HTML page (${contentType || "unknown content type"}).`);
  }

  const html = await readCapped(res, MAX_HTML_BYTES);

  const ogTitle = metaContent(html, ["og:title"]);
  const ogDesc = metaContent(html, ["og:description"]);
  const ogImage = absoluteUrl(metaContent(html, ["og:image", "og:image:url", "og:image:secure_url"]), finalUrl);
  const twitterImage = absoluteUrl(metaContent(html, ["twitter:image", "twitter:image:src"]), finalUrl);
  const ogUrl = absoluteUrl(metaContent(html, ["og:url"]), finalUrl);
  const siteName = metaContent(html, ["og:site_name"]);
  const metaDesc = metaContent(html, ["description"]);
  const title = titleTag(html);

  const description = ogDesc || metaDesc;
  const image = ogImage || twitterImage;
  const imageSource: SiteMetadata["imageSource"] = ogImage ? "og" : twitterImage ? "twitter" : "";

  if (!image) warnings.push("No Open Graph image found — a screenshot fallback is available.");
  if (!ogTitle && !title) warnings.push("No usable page title found.");
  if (/authwall|login\.html/i.test(finalUrl)) {
    warnings.push("LinkedIn served a login wall — only limited public metadata may be available.");
  }
  if (!description) warnings.push("No description meta tag found.");

  const cleanHtml = stripNoise(html);
  const headings = [
    ...extractTags(cleanHtml, "h1", 6),
    ...extractTags(cleanHtml, "h2", 12),
    ...extractTags(cleanHtml, "h3", 12),
  ].slice(0, 12);
  const paragraphs = extractParagraphs(cleanHtml, 8);

  const out: SiteMetadata = {
    requestedUrl: trimmed,
    finalUrl: ogUrl || finalUrl,
    title: ogTitle || title,
    description,
    image,
    imageSource,
    siteName,
    warnings,
    headings,
    paragraphs,
    generator: metaContent(html, ["generator"]),
    techHints: detectTech(html, res.headers),
    lang: htmlLang(html),
  };
  cacheSet(key, out);
  return out;
}

export async function withScreenshotFallback(meta: SiteMetadata, wantScreenshot: boolean): Promise<SiteMetadata> {
  if (meta.image || !wantScreenshot) return meta;
  const shot = await screenshotUrl(meta.finalUrl || meta.requestedUrl);
  return { ...meta, image: shot, imageSource: "screenshot" };
}
