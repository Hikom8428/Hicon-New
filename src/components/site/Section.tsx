import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, type Crumb } from "@/lib/schema";

export function SectionHeading({ eyebrow, title, text, light = false }: { eyebrow: string; title: string; text?: string; light?: boolean }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 className={`mt-2 font-display text-3xl font-bold sm:text-4xl ${light ? "text-white" : "text-neutral-dark"}`}>{title}</h2>
      {text && <p className={`mt-3 ${light ? "text-slate-300" : "text-slate-600"}`}>{text}</p>}
    </div>
  );
}

export function PageHeader({ title, text, crumbs = [], breadcrumbLd = false }: { title: string; text?: string; crumbs?: Crumb[]; breadcrumbLd?: boolean }) {
  return (
    <div className="bg-gradient-to-br from-primary to-neutral-dark text-white">
      {breadcrumbLd && <JsonLd data={breadcrumbSchema(crumbs)} />}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-300">
          <Link href="/" className="hover:text-white">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label}> / {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : c.label}</span>
          ))}
        </nav>
        <h1 className="font-display text-3xl font-bold sm:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-slate-200">{text}</p>}
      </div>
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 py-14 ${className}`}>{children}</div>;
}
