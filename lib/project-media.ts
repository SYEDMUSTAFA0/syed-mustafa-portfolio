import { unstable_cache } from "next/cache";
import { fetchSiteMetadata, withScreenshotFallback } from "./import-meta";

export interface ResolvedProjectMedia {
  image: string | null;
  imageSource: "cms" | "og" | "twitter" | "screenshot" | "none";
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
}

const fetchCachedRemoteMeta = unstable_cache(
  async (demoUrl: string): Promise<ResolvedProjectMedia> => {
    try {
      const meta = await Promise.race([
        fetchSiteMetadata(demoUrl),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("OG fetch timeout")), 2600)
        ),
      ]);
      const withShot = await Promise.race([
        withScreenshotFallback(meta, true),
        new Promise<typeof meta>((resolve) => setTimeout(() => resolve(meta), 1800)),
      ]);
      const src =
        withShot.imageSource === "og" ||
        withShot.imageSource === "twitter" ||
        withShot.imageSource === "screenshot"
          ? withShot.imageSource
          : "none";
      return {
        image: withShot.image || null,
        imageSource: withShot.image ? src : "none",
        ogTitle: withShot.title || undefined,
        ogDescription: withShot.description || undefined,
        ogUrl: withShot.finalUrl || undefined,
      };
    } catch {
      return {
        image: `https://image.thum.io/get/width/1200/crop/800/${demoUrl}`,
        imageSource: "screenshot",
      };
    }
  },
  ["project-og-meta-v1"],
  { revalidate: 3600 }
);

export async function resolveProjectMedia(input: {
  thumbnail: string;
  ogImage: string;
  firstImageUrl?: string;
  demoUrl: string;
}): Promise<ResolvedProjectMedia> {
  const cmsMedia = input.thumbnail || input.ogImage || input.firstImageUrl || "";
  if (cmsMedia) {
    return { image: cmsMedia, imageSource: "cms" };
  }
  if (input.demoUrl && /^https?:\/\//i.test(input.demoUrl)) {
    return fetchCachedRemoteMeta(input.demoUrl);
  }
  return { image: null, imageSource: "none" };
}
