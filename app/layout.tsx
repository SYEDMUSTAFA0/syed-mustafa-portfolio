import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/data";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(siteUrl),
    title: s.seo_title || `${s.site_name} — Full Stack Developer`,
    description: s.seo_description || s.hero_subtitle,
    keywords: s.seo_keywords,
    openGraph: {
      title: s.seo_title || s.site_title,
      description: s.seo_description || s.hero_subtitle,
      type: "website",
      url: siteUrl,
      siteName: s.site_name,
    },
    twitter: {
      card: "summary_large_image",
      title: s.seo_title || s.site_title,
      description: s.seo_description || s.hero_subtitle,
    },
    alternates: { canonical: siteUrl },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: s.site_name || "Syed Mustafa",
        jobTitle: "Full Stack Developer | Creative UI Engineer | Digital Growth Specialist",
        url: siteUrl,
        email: `mailto:${s.email || "musu92syed@gmail.com"}`,
        address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
        sameAs: [s.github_url, s.linkedin_url].filter(Boolean),
        knowsAbout: [
          "Angular",
          "React",
          "Next.js",
          "Node.js",
          "TypeScript",
          "PHP",
          "Python",
          "MySQL",
          "OpenLayers",
        ],
      },
      {
        "@type": "WebSite",
        name: s.site_name || "Syed Mustafa — Portfolio",
        url: siteUrl,
      },
    ],
  };
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col noise">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <AssistantWidget />
      </body>
    </html>
  );
}
