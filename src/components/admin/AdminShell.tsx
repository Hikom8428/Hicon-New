"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, Menu } from "lucide-react";
import { api } from "./client";

export function AdminShell({ user, children }: { user: { name: string; role: string }; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups: [string, [string, string][]][] = [
    ["Overview", [["Dashboard", "/admin"], ["Leads", "/admin/leads"]]],
    ["Catalogue", [["Products", "/admin/products"], ["Categories", "/admin/categories"], ["Industries", "/admin/industries"], ["Services", "/admin/services"]]],
    ["Content", [["Projects", "/admin/projects"], ["Gallery", "/admin/gallery"], ["Testimonials", "/admin/testimonials"], ["Client Logos", "/admin/clients"], ["Downloads", "/admin/downloads"], ["Blog Posts", "/admin/posts"], ["Blog Categories", "/admin/blog-categories"]]],
    ["Site", [["Trust Stats", "/admin/stats"], ["Settings", "/admin/settings"], ...(user.role === "ADMIN" ? [["Users", "/admin/users"] as [string, string]] : []), ["My Account", "/admin/account"]]],
  ];

  async function logout() {
    await api("/api/auth/logout", "POST").catch(() => undefined);
    window.location.href = "/admin/login";
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-neutral-dark text-slate-300 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/admin" className="font-display text-xl font-bold text-white">HICON <span className="text-accent">Admin</span></Link>
          <button type="button" className="lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button>
        </div>
        <nav aria-label="Admin" className={`${open ? "block" : "hidden"} px-2 pb-4 lg:block`}>
          {groups.map(([title, links]) => (
            <div key={title} className="mb-4">
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">{title}</p>
              {links.map(([label, href]) => {
                const current = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={current ? "page" : undefined}
                    className={`block rounded-md px-2 py-1.5 text-sm ${current ? "bg-primary text-white" : "hover:bg-white/10"}`}>
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-end gap-4 border-b border-slate-200 bg-white px-5 py-3 text-sm">
          <a href="/" target="_blank" className="font-semibold text-primary">View site ↗</a>
          <span className="text-slate-600">{user.name} · <span className="font-semibold">{user.role}</span></span>
          <button type="button" onClick={logout} className="btn-outline !px-3 !py-1.5"><LogOut className="h-4 w-4" /> Sign out</button>
        </header>
        <div className="p-5">
          {user.role === "VIEWER" && <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">You have view-only access.</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

export function AdminTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
