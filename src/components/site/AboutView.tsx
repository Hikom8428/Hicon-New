import Link from "next/link";
import { Markdown } from "@/components/ui/Markdown";
import { SmartImage } from "@/components/ui/SmartImage";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { ABOUT_LINKS } from "./nav-data";
import { Container, PageHeader } from "./Section";

export const ABOUT_SECTIONS: Record<string, { title: string; description: string }> = {
  overview: { title: "About Hicon", description: "Hicon Engineering Company (P) Limited manufactures insulated doors, panels, cold rooms and clean rooms in Greater Noida." },
  "mission-vision": { title: "Mission & Vision", description: "Where Hicon is heading and the standard we hold ourselves to." },
  values: { title: "Our Values", description: "The values that guide how Hicon designs, builds and serves." },
  "director-message": { title: "Director's Message", description: "A message from the Director's desk at Hicon Engineering." },
};

export async function AboutView({ section }: { section: string }) {
  const s = await getSettings();
  const content =
    section === "mission-vision" ? `## Our Vision\n\n${s.vision}\n\n## Our Mission\n\n${s.mission}`
    : section === "values" ? s.companyValues
    : section === "director-message" ? s.directorMessage
    : s.aboutOverview;
  const path = section === "overview" ? "/about" : `/about/${section}`;
  return (
    <>
      <PageHeader title={ABOUT_SECTIONS[section]!.title} crumbs={[{ label: "About Us", href: "/about" }, { label: ABOUT_SECTIONS[section]!.title }]} />
      <Container className="grid items-start gap-10 lg:grid-cols-[220px_1fr]">
        <AboutNav current={path} />
        <div>
          <Markdown>{content}</Markdown>
          {section === "overview" && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl"><SmartImage src="/images/site/factory.jpg" sizes="(min-width: 1280px) 486px, (min-width: 640px) 50vw, 100vw" alt="Hicon manufacturing facility" /></div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl"><SmartImage src="/images/site/office.jpg" sizes="(min-width: 1280px) 486px, (min-width: 640px) 50vw, 100vw" alt="Hicon office building" /></div>
            </div>
          )}
        </div>
      </Container>
    </>
  );
}

export function AboutNav({ current }: { current: string }) {
  return (
    <nav aria-label="About sections" className="card h-fit p-2">
      {ABOUT_LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}
          className={cn("block rounded-md px-3 py-2 text-sm font-semibold", l.href === current ? "bg-primary text-white" : "text-slate-700 hover:bg-background")}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
