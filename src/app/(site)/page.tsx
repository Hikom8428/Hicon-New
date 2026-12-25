import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Download, Factory, Ruler, ShieldCheck, Thermometer, Truck, Wrench } from "lucide-react";
import { CaseStudyCard } from "@/components/site/CaseStudy";
import { CatalogTabs } from "@/components/site/CatalogTabs";
import { CountUp } from "@/components/site/CountUp";
import { IndustryCards } from "@/components/site/IndustryCards";
import { QuoteFormLoader } from "@/components/site/QuoteSection";
import { Container, SectionHeading } from "@/components/site/Section";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { toCard } from "@/lib/card";
import { db } from "@/lib/db";
import { getCategoriesWithProducts, getIndustries, getMasterCatalogue, getProducts } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return pageMeta({ title: "Hicon Engineering — Insulated Doors, Panels & Docking Solutions", description: s.heroSubtitle, path: "/", absoluteTitle: true });
}

const WHY = [
  { icon: Factory, title: "Own manufacturing", text: "Panels and doors are fabricated at our Greater Noida works, so dimensions, finishes and lead times stay under one roof." },
  { icon: Thermometer, title: "Built for the temperature", text: "Core thickness, gaskets, heaters and hardware are selected for chiller, freezer or blast-freezer duty, not picked from a single standard door." },
  { icon: Ruler, title: "Made to opening size", text: "Doors and panels are engineered to your site drawings, with custom clear openings and finishes." },
  { icon: Wrench, title: "Installation & service", text: "Pan-India installation, commissioning and spares for gaskets, rollers, heaters and automation." },
  { icon: ShieldCheck, title: "ISO 9001:2015", text: "A certified quality management system covers design, fabrication and dispatch." },
  { icon: Truck, title: "One accountable vendor", text: "Insulated envelope, doors and loading-bay equipment from a single team avoids interface gaps on site." },
];

export default async function HomePage() {
  const s = await getSettings();
  const [stats, industries, categories, products, featured, studies, clients, testimonials, catalogue] = await Promise.all([
    db.stat.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    getIndustries(),
    getCategoriesWithProducts(),
    getProducts(),
    db.project.findMany({ where: { active: true, featured: true, isCaseStudy: false }, orderBy: { order: "asc" }, take: 3 }),
    db.project.findMany({ where: { active: true, isCaseStudy: true }, orderBy: { order: "asc" }, take: 3 }),
    db.clientLogo.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    db.testimonial.findMany({ where: { active: true }, orderBy: { order: "asc" }, take: 6 }),
    getMasterCatalogue(),
  ]);

  const cards = products.map(toCard);
  const tabs = [
    // "All" shows featured products first so the first screen stays scannable.
    { id: "all", label: "All", products: [...products].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 9).map(toCard) },
    ...categories
      .filter((c) => c.products.length)
      .map((c) => ({ id: c.slug, label: c.name, products: cards.filter((p) => p.categoryName === c.name) })),
  ];
  const cta2 = s.heroCta2Href || catalogue || "/downloads";
  // Repeat short logo lists so the marquee fills the row; -50% translation then loops seamlessly.
  const half = clients.length ? Array.from({ length: Math.ceil(8 / clients.length) }, () => clients).flat() : [];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-neutral-dark text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">{s.tagline}</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl xl:text-6xl">{s.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-lg text-slate-200">{s.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={s.heroCta1Href || "/quote"} className="btn-accent !px-6 !py-3">{s.heroCta1Label}</Link>
              <a href={cta2} className="btn border border-white/40 !px-6 !py-3 text-white hover:bg-white hover:text-primary">
                <Download className="h-4 w-4" /> {s.heroCta2Label}
              </a>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-slate-300"><BadgeCheck className="h-4 w-4 text-accent" /> ISO 9001:2015 certified manufacturer</p>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
            {s.heroVideoUrl ? (
              <video src={s.heroVideoUrl} poster={s.heroImage || undefined} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <SmartImage src={s.heroImage} alt="Hicon insulated sliding and hinged doors installed in a cold room" priority sizes="(min-width: 1280px) 604px, (min-width: 1024px) calc(50vw - 36px), calc(100vw - 32px)" />
            )}
          </div>
        </div>
      </section>

      {s.showStats && stats.length > 0 && (
        <section aria-label="Company figures" className="border-b border-slate-200 bg-white">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 text-center lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.id} className="flex flex-col-reverse">
                <dt className="mt-1 text-sm font-medium text-slate-600">{stat.label}</dt>
                <dd className="font-display text-4xl font-bold text-primary sm:text-5xl"><CountUp value={stat.value} suffix={stat.suffix} /></dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {s.showIndustries && (
        <Container>
          <SectionHeading eyebrow="Explore by industry" title="Solutions shaped around your process" text="Choose your sector to see the doors, panels and dock equipment we typically specify for it." />
          <IndustryCards industries={industries} to="products" />
        </Container>
      )}

      {s.showCatalog && (
        <section className="bg-white">
          <Container>
            <SectionHeading eyebrow="Product catalogue" title="Insulated doors, panels & dock equipment" />
            <CatalogTabs tabs={tabs} />
            <div className="mt-8 text-center"><Link href="/products" className="btn-outline">See all {cards.length} products</Link></div>
          </Container>
        </section>
      )}

      {s.showWhy && (
        <Container>
          <SectionHeading eyebrow="Why choose Hicon" title="Engineering you can put a temperature on" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ icon: Icon, title, text }) => (
              <Reveal key={title}>
                <div className="card card-hover h-full p-6">
                  <Icon className="h-8 w-8 text-accent" />
                  <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      )}

      {s.showProjects && (featured.length > 0 || studies.length > 0) && (
        <section className="bg-white">
          <Container>
            <SectionHeading eyebrow="Projects" title="Featured work & case studies" />
            {featured.length > 0 && (
              <div className="mb-10 grid gap-5 md:grid-cols-3">
                {featured.map((p) => (
                  <Link key={p.id} href={`/projects#${p.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl">
                    <SmartImage src={p.image} alt="" sizes="(min-width: 1280px) 406px, (min-width: 768px) 33vw, 100vw" className="transition duration-500 group-hover:scale-105" />
                    <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-5 text-white">
                      <span className="font-display text-xl font-semibold">{p.title}</span>
                      <span className="text-sm text-slate-200">{p.location}{p.illustrative && " · Representative scenario"}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
            <div className="grid gap-6 lg:grid-cols-3">
              {studies.map((study) => <Reveal key={study.id}><CaseStudyCard study={study} /></Reveal>)}
            </div>
          </Container>
        </section>
      )}

      {s.showClients && half.length > 0 && (
        <section aria-label="Our clients" className="overflow-hidden border-y border-slate-200 bg-background py-8">
          <p className="mb-5 text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Trusted by cold-chain businesses</p>
          <div className="flex w-max animate-marquee gap-10 pr-10 hover:[animation-play-state:paused]">
            {[...half, ...half].map((c, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${c.id}-${i}`} src={c.logoUrl} alt={i < clients.length ? c.name : ""} loading="lazy" className="h-14 w-48 shrink-0 object-contain" />
            ))}
          </div>
        </section>
      )}

      {s.showTestimonials && testimonials.length > 0 && (
        <Container>
          <SectionHeading eyebrow="Customer voices" title="What our customers say" />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <Reveal key={t.id}>
                <figure className="card h-full p-6">
                  <blockquote className="text-slate-700">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="block font-bold">{t.author}</span>
                    <span className="text-slate-500">{[t.designation, t.company].filter(Boolean).join(", ")}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Container>
      )}

      {s.showQuoteForm && (
        <section id="quote" className="bg-neutral-dark">
          <Container className="grid gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <SectionHeading eyebrow="Requirement estimator" title="Tell us your opening size" text="Share the size, temperature and city. We will come back with a suitable door or panel specification and a quotation." light />
              <ProductHint />
            </div>
            <div className="lg:col-span-3"><QuoteFormLoader /></div>
          </Container>
        </section>
      )}
    </>
  );
}

function ProductHint() {
  return (
    <ul className="space-y-3 text-sm text-slate-300">
      <li>• Measure the clear opening, not the wall cut-out.</li>
      <li>• Mention the product stored and the temperature to be held.</li>
      <li>• Tell us about forklift or pallet-truck traffic through the door.</li>
    </ul>
  );
}
