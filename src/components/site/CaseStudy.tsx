import type { Project } from "@prisma/client";
import { SmartImage } from "@/components/ui/SmartImage";

export function CaseStudyCard({ study }: { study: Project }) {
  return (
    <article id={study.slug} className="card flex h-full flex-col overflow-hidden">
      {study.image && <div className="relative aspect-video"><SmartImage src={study.image} alt={study.title} /></div>}
      <div className="flex-1 p-5">
        {study.illustrative && <p className="mb-2 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">Representative scenario</p>}
        <h3 className="font-display text-xl font-semibold">{study.title}</h3>
        <p className="mt-1 text-xs text-slate-500">{[study.client, study.location, study.year].filter(Boolean).join(" · ")}</p>
        <dl className="mt-4 space-y-3 text-sm">
          {([["Problem", study.problem], ["Solution", study.solution], ["Outcome", study.outcome]] as const).map(([label, value]) =>
            value ? (
              <div key={label} className="border-l-4 border-accent/70 pl-3">
                <dt className="font-bold text-primary">{label}</dt>
                <dd className="text-slate-600">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>
    </article>
  );
}
