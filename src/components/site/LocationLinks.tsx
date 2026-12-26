import Link from "next/link";

export function LocationLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block rounded-full border border-slate-300 bg-white px-3 py-2.5 text-sm transition sm:py-1.5 hover:border-primary hover:text-primary">{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
