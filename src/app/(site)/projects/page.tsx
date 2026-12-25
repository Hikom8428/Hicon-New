import type { Metadata } from "next";
import { CaseStudyCard } from "@/components/site/CaseStudy";
import { Container, PageHeader, SectionHeading } from "@/components/site/Section";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { db } from "@/lib/db";
import { youtubeEmbed } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Projects & Gallery", description: "Installations, case studies, photos and videos from Hicon Engineering.", path: "/projects" });

export default async function ProjectsPage() {
  const [projects, gallery] = await Promise.all([
    db.project.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    db.galleryItem.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
  ]);
  const studies = projects.filter((p) => p.isCaseStudy);
  const others = projects.filter((p) => !p.isCaseStudy);
  const photos = gallery.filter((g) => g.type === "IMAGE");
  const videos = gallery.filter((g) => g.type === "VIDEO");
  return (
    <>
      <PageHeader title="Projects & Gallery" crumbs={[{ label: "Projects" }]} />
      {others.length > 0 && (
        <Container>
          <SectionHeading eyebrow="Projects" title="Installations" />
          <div className="grid gap-5 md:grid-cols-3">
            {others.map((p, i) => (
              <article key={p.id} id={p.slug} className="card overflow-hidden">
                <div className="relative aspect-[4/3]"><SmartImage src={p.image} alt={p.title} priority={i < 3} sizes="(min-width: 1280px) 406px, (min-width: 768px) 33vw, 100vw" /></div>
                <div className="p-4">
                  <h3 className="font-display text-lg font-semibold">{p.title}</h3>
                  <p className="text-xs text-slate-500">{[p.client, p.location, p.year].filter(Boolean).join(" · ")}{p.illustrative && " · Representative scenario"}</p>
                  <p className="mt-2 text-sm text-slate-600">{p.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      )}
      {studies.length > 0 && (
        <section className="bg-white">
          <Container>
            <SectionHeading eyebrow="Case studies" title="Problem → Solution → Outcome" />
            <div className="grid gap-6 lg:grid-cols-3">{studies.map((s) => <Reveal key={s.id}><CaseStudyCard study={s} /></Reveal>)}</div>
          </Container>
        </section>
      )}
      {photos.length > 0 && (
        <Container>
          <SectionHeading eyebrow="Gallery" title="Photos" />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {photos.map((g) => (
              <li key={g.id}>
                <a href={g.url} target="_blank" rel="noopener" className="group relative block aspect-square overflow-hidden rounded-lg">
                  <SmartImage src={g.url} alt={g.title} sizes="(min-width: 1280px) 303px, (min-width: 768px) 25vw, 50vw" className="transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1 text-xs text-white">{g.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      )}
      {videos.length > 0 && (
        <Container>
          <SectionHeading eyebrow="Gallery" title="Videos" />
          <div className="grid gap-5 md:grid-cols-2">
            {videos.map((v) => {
              const embed = youtubeEmbed(v.url);
              return (
                <figure key={v.id}>
                  {embed ? (
                    <iframe src={embed} title={v.title} loading="lazy" allowFullScreen className="aspect-video w-full rounded-lg" />
                  ) : (
                    <video src={v.url} poster={v.thumbnail || undefined} controls preload="metadata" className="aspect-video w-full rounded-lg bg-black" />
                  )}
                  <figcaption className="mt-2 text-sm font-semibold">{v.title}</figcaption>
                </figure>
              );
            })}
          </div>
        </Container>
      )}
    </>
  );
}
