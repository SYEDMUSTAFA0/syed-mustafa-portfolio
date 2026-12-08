// Extract readable text strings from a JS-rendered site's asset bundles.
// Usage: npx tsx scripts/extract-spa-text.ts <url> [maxAssets]
const UA = "Mozilla/5.0 (compatible; portfolio-audit/1.0)";

async function get(u: string): Promise<string> {
  const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

function strings(js: string): string[] {
  const out = new Set<string>();
  const re = /"([^"\\]{25,400})"|'([^'\\]{25,400})'|`([^`\\]{25,400})`/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(js))) {
    const s = (m[1] || m[2] || m[3] || "").replace(/\\n/g, " ").replace(/\s+/g, " ").trim();
    if (/^[A-Za-z0-9]/.test(s) && /[a-z] [a-z]/i.test(s) && !/^[a-z0-9_.\-/]+$/.test(s)) {
      out.add(s);
    }
  }
  return [...out];
}

(async () => {
  const site = process.argv[2];
  const maxAssets = Number(process.argv[3] || 12);
  const html = await get(site);
  const base = new URL(site);
  const assets = [
    ...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g),
    ...html.matchAll(/(?:src|href)="(\/[^"]*\/_next\/static\/[^"]+\.js)"/g),
  ]
    .map((m) => new URL(m[1], base).toString())
    .slice(0, maxAssets);
  console.log(`assets: ${assets.length}`);
  const all = new Set<string>();
  for (const a of assets) {
    try {
      const js = await get(a);
      for (const s of strings(js)) all.add(s);
    } catch (e) {
      console.log("asset fail", a, (e as Error).message);
    }
  }
  const arr = [...all].filter((s) => s.length > 30);
  console.log(`strings: ${arr.length}`);
  for (const s of arr.slice(0, 220)) console.log("-", s);
})();
