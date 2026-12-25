import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@prisma/client";
import { telLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";

export function Footer({ settings: s, categories }: { settings: SiteSettings; categories: { name: string; slug: string }[] }) {
  const quick = [
    ["About Us", "/about"], ["Industries", "/industries"], ["Services", "/services"], ["Projects & Gallery", "/projects"],
    ["Downloads", "/downloads"], ["Knowledge Hub", "/blog"], ["Contact", "/contact"], ["Request a Quote", "/quote"],
  ] as const;
  const social = [["LinkedIn", s.linkedinUrl], ["Facebook", s.facebookUrl], ["YouTube", s.youtubeUrl], ["Instagram", s.instagramUrl]].filter(([, url]) => url);
  return (
    <footer className="bg-neutral-dark text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo src={s.logoUrl} name={s.companyName} light />
          <p className="mt-4 text-sm leading-relaxed">{s.companyName} designs, manufactures and installs insulated doors, panels and docking equipment across India.</p>
          <ul className="mt-4 flex flex-wrap gap-3 text-sm">
            {social.map(([label, url]) => (
              <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">{label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Quick links</h2>
          <ul className="space-y-2 text-sm">
            {quick.map(([label, href]) => <li key={href}><Link href={href} className="hover:text-accent">{label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Product categories</h2>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => <li key={c.slug}><Link href={`/products?category=${c.slug}`} className="hover:text-accent">{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Contact</h2>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-accent" />{s.address}</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-accent" />
              <span><a href={telLink(s.phone)} className="hover:text-accent">{s.phone}</a>{s.landline && <><br /><a href={telLink(s.landline)} className="hover:text-accent">{s.landline}</a></>}</span>
            </li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-accent" /><a href={`mailto:${s.email}`} className="break-all hover:text-accent">{s.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {s.companyName}. {s.tagline}.
      </div>
    </footer>
  );
}
