"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, MessageCircle, Phone, X } from "lucide-react";
import { ABOUT_LINKS } from "./nav-data";

interface Group {
  title?: string;
  links: { href: string; label: string }[];
}
interface Item {
  label: string;
  href: string;
  groups?: Group[];
  wide?: boolean;
}

export function Navbar({ logo, industries, categories, phoneHref, whatsappHref }: {
  logo: ReactNode;
  industries: { name: string; slug: string; summary: string }[];
  categories: { name: string; slug: string; products: { name: string; slug: string }[] }[];
  phoneHref: string;
  whatsappHref: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items: Item[] = [
    { label: "About Us", href: "/about", groups: [{ links: ABOUT_LINKS }] },
    {
      label: "Industries", href: "/industries",
      groups: [{ title: "Solutions by industry", links: industries.map((i) => ({ href: `/industries/${i.slug}`, label: i.name })) }],
    },
    {
      label: "Products", href: "/products", wide: true,
      groups: categories.map((c) => ({ title: c.name, links: c.products.map((p) => ({ href: `/products/${p.slug}`, label: p.name })) })),
    },
    { label: "Services", href: "/services" },
    { label: "Projects", href: "/projects" },
    { label: "Downloads", href: "/downloads" },
    { label: "Blog", href: "/blog" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/40 bg-white/80 shadow-sm backdrop-blur-xl" onMouseLeave={() => setOpen(null)}>
      <nav aria-label="Main" className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="shrink-0">{logo}</Link>

        <ul className="hidden items-center xl:flex">
          {items.map((item) => (
            <li key={item.label} className={item.wide ? "" : "relative"} onMouseEnter={() => setOpen(item.groups ? item.label : null)}>
              <div className="flex items-center">
                <Link href={item.href} className="py-5 pl-3 pr-1 text-sm font-semibold text-neutral-dark transition-colors hover:text-accent">
                  {item.label}
                </Link>
                {item.groups ? (
                  <button
                    type="button"
                    aria-label={`${item.label} menu`}
                    aria-expanded={open === item.label}
                    // Keyboard activation (detail 0) toggles. A mouse or touch click only opens,
                    // because hovering has already opened the menu by the time it lands.
                    onClick={(e) => setOpen(e.detail === 0 && open === item.label ? null : item.label)}
                    className="py-5 pr-1 text-slate-500"
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open === item.label ? "rotate-180" : ""}`} />
                  </button>
                ) : <span className="pr-2" />}
              </div>
              <AnimatePresence>
                {item.groups && open === item.label && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.16 }}
                    className={`absolute top-full rounded-b-xl border border-slate-200 bg-white p-5 shadow-card ${
                      item.wide ? "inset-x-4 grid max-h-[calc(100dvh-5rem)] grid-cols-3 gap-6 overflow-y-auto" : "left-0 w-72"
                    }`}
                  >
                    {item.groups.map((group, index) => (
                      <div key={group.title ?? index}>
                        {group.title && <p className="mb-2 text-xs font-bold uppercase tracking-wider text-accent">{group.title}</p>}
                        <ul>
                          {group.links.map((link) => (
                            <li key={link.href}>
                              <Link href={link.href} className="block rounded-md px-2 py-1.5 text-sm text-slate-700 transition-colors hover:bg-background hover:text-primary">
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <a href={phoneHref} aria-label="Call us" className="rounded-full p-2 text-primary transition hover:bg-primary/10"><Phone className="h-5 w-5" /></a>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="rounded-full p-2 text-emerald-600 transition hover:bg-emerald-50">
            <MessageCircle className="h-5 w-5" />
          </a>
          <Link href="/quote" className="btn-accent hidden !px-4 !py-2 sm:inline-flex">Request a Quote</Link>
          <button type="button" className="rounded-md p-2 xl:hidden" aria-label="Toggle menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {mobile && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 xl:hidden">
          {items.map((item) =>
            item.groups ? (
              <details key={item.label} className="border-b border-slate-100 py-2">
                <summary className="cursor-pointer py-1 font-semibold">{item.label}</summary>
                <Link href={item.href} className="block py-1.5 pl-3 text-sm font-semibold text-primary">All {item.label}</Link>
                {item.groups.map((group, index) => (
                  <div key={group.title ?? index} className="pl-3">
                    {group.title && <p className="pt-2 text-xs font-bold uppercase text-accent">{group.title}</p>}
                    {group.links.map((link) => (
                      <Link key={link.href} href={link.href} className="block py-1.5 text-sm text-slate-700">{link.label}</Link>
                    ))}
                  </div>
                ))}
              </details>
            ) : (
              <Link key={item.label} href={item.href} className="block border-b border-slate-100 py-3 font-semibold">{item.label}</Link>
            ),
          )}
          <Link href="/quote" className="btn-accent mt-3 w-full">Request a Quote</Link>
        </div>
      )}
    </header>
  );
}
