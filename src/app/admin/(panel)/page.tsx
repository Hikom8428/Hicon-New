import Link from "next/link";
import { AdminTitle } from "@/components/admin/AdminShell";
import { db } from "@/lib/db";
import { findLeads } from "@/lib/leads";
import { formatDate } from "@/lib/utils";

export default async function Dashboard() {
  const [leads, newLeads, products, posts, recent] = await Promise.all([
    db.lead.count(),
    db.lead.count({ where: { status: "NEW" } }),
    db.product.count({ where: { active: true } }),
    db.blogPost.count({ where: { status: "PUBLISHED" } }),
    findLeads(undefined, undefined, 8),
  ]);
  const cards = [
    ["Total leads", leads, "/admin/leads"],
    ["New, not yet contacted", newLeads, "/admin/leads?status=NEW"],
    ["Active products", products, "/admin/products"],
    ["Published blog posts", posts, "/admin/posts"],
  ] as const;
  return (
    <>
      <AdminTitle title="Dashboard">
        <Link href="/admin/products/new" className="btn-primary">Add product</Link>
        <Link href="/admin/posts/new" className="btn-outline">Write post</Link>
        <Link href="/admin/settings" className="btn-outline">Edit homepage</Link>
      </AdminTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="card card-hover p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="font-display text-4xl font-bold text-primary">{value}</p>
          </Link>
        ))}
      </div>
      <h2 className="mb-2 mt-8 font-display text-xl font-semibold">Recent quote requests</h2>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <tbody>
            {recent.map((l) => (
              <tr key={l.id} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-2 font-semibold">{l.name}<span className="block text-xs font-normal text-slate-500">{l.company}</span></td>
                <td className="px-3 py-2">{l.productType || l.categoryName || "General enquiry"}</td>
                <td className="px-3 py-2">{l.city}</td>
                <td className="px-3 py-2">{l.status}</td>
                <td className="px-3 py-2 text-right text-slate-500">{formatDate(l.createdAt)}</td>
              </tr>
            ))}
            {recent.length === 0 && <tr><td className="px-3 py-8 text-center text-slate-500">No quote requests yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
