import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm, type SettingField } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

const f = (name: string, label: string, opts: Partial<SettingField> = {}): SettingField => ({
  name, label, ...opts,
});

export default async function SettingsPage() {
  const s = await getSettings();
  const v = (k: string) => s[k] ?? "";

  const sections = [
    {
      title: "Identity & hero",
      fields: [
        f("site_name", "Site / display name", { defaultValue: v("site_name") }),
        f("site_title", "Professional title", { defaultValue: v("site_title") }),
        f("tagline", "Hero tagline", { defaultValue: v("tagline") }),
        f("hero_subtitle", "Hero supporting text", { type: "textarea", rows: 3, defaultValue: v("hero_subtitle") }),
        f("hero_primary_cta", "Primary CTA label", { defaultValue: v("hero_primary_cta") }),
        f("hero_secondary_cta", "Secondary CTA label", { defaultValue: v("hero_secondary_cta") }),
      ],
    },
    {
      title: "About & contact",
      fields: [
        f("about", "About section text", { type: "textarea", rows: 8, defaultValue: v("about") }),
        f("location", "Location", { defaultValue: v("location") }),
        f("email", "Public email", { defaultValue: v("email") }),
        f("phone", "Phone", { defaultValue: v("phone") }),
      ],
    },
    {
      title: "Social links",
      fields: [
        f("github_url", "GitHub URL", { type: "url", defaultValue: v("github_url") }),
        f("linkedin_url", "LinkedIn URL", { type: "url", defaultValue: v("linkedin_url") }),
        f("resume_url", "Resume URL", { type: "url", placeholder: "/dl/resume", defaultValue: v("resume_url") }),
      ],
    },
    {
      title: "Appearance",
      fields: [
        f("accent_color", "Accent colour (hex)", { placeholder: "#8b5cf6", defaultValue: v("accent_color") || "#8b5cf6" }),
        f("theme", "Theme", { placeholder: "dark", defaultValue: v("theme") || "dark" }),
      ],
    },
    {
      title: "Public content visibility",
      fields: [
        f("show_experience", "Professional experience", { type: "checkbox", defaultValue: v("show_experience") }),
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Website settings"
        description="Control the public site's identity, hero copy, about text, contact details and social links. Changes publish instantly."
      />
      <SettingsForm sections={sections} />
    </div>
  );
}
