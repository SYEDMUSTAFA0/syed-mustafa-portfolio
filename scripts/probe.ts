import { fetchSiteMetadata } from "../lib/import-meta";

const urls = process.argv.slice(2);
(async () => {
  for (const u of urls) {
    try {
      const m = await fetchSiteMetadata(u);
      console.log("OK", u, "->", m.finalUrl);
      console.log("   title:", m.title);
      console.log("   image:", m.imageSource, m.image.slice(0, 120));
      console.log("   desc:", m.description.slice(0, 160));
    } catch (e) {
      console.log("FAIL", u, "->", e instanceof Error ? e.message : e);
    }
  }
})();
