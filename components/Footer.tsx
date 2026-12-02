import { ArrowUpRight, CalendarDays, Mail, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { getSetting } from "@/lib/data";

export async function Footer() {
  const [name, email, location, github, linkedin] = await Promise.all([
    getSetting("site_name", "Syed Mustafa"),
    getSetting("email"),
    getSetting("location"),
    getSetting("github_url"),
    getSetting("linkedin_url"),
  ]);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="font-display text-xl font-bold">
            {name}
            <span className="text-gradient">.</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fog">
            Full Stack Developer crafting modern web applications and interactive digital
            experiences.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-fog/60">Navigate</h4>
          <ul className="space-y-2 text-sm text-fog">
            {[
              ["About", "#about"],
              ["Expertise", "#expertise"],
              ["Industries", "#industries"],
              ["Projects", "#projects"],
              ["Growth", "#growth"],
              ["Contact", "#contact"],
            ].map(([label, href]) => (
              <li key={href}>
                <a href={href} className="transition-colors hover:text-mist">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-fog/60">Connect</h4>
          <ul className="space-y-3 text-sm text-fog">
            <li>
              <a href={github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-mist">
                <GithubIcon className="h-[15px] w-[15px]" /> GitHub <ArrowUpRight size={12} className="opacity-50" />
              </a>
            </li>
            <li>
              <a href={linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-mist">
                <LinkedinIcon className="h-[15px] w-[15px]" /> LinkedIn <ArrowUpRight size={12} className="opacity-50" />
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className="inline-flex items-center gap-2 transition-colors hover:text-mist">
                <Mail size={15} /> {email}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-fog/60">Based in</h4>
          <p className="inline-flex items-center gap-2 text-sm text-fog">
            <MapPin size={15} /> {location}
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-fog">
            <CalendarDays size={15} /> 3+ years of experience
          </p>
        </div>
      </div>
      <div className="border-t border-line/60 py-6 text-center text-xs text-fog/60">
        © {year} {name}. All rights reserved.
      </div>
    </footer>
  );
}
