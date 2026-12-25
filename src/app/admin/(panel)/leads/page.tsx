import Link from "next/link";
import { AdminTitle } from "@/components/admin/AdminShell";
import { canEdit, requireUser } from "@/lib/auth";
import { findLeads, LEAD_STATUSES } from "@/lib/leads";
import { formatDate } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import { LeadActions } from "./LeadActions";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const user = await requireUser();
  const { q = "", status = "" } = await searchParams;
  const leads = await findLeads(q, status);
  const query = new URLSearchParams({ q, status }).toString();

  return (
    <>
      <AdminTitle title={`Leads (${leads.length})`}>
        <a href={`/api/admin/leads/export?${query}`} className="btn-outline">Export CSV</a>
      </AdminTitle>
      <form className="mb-4 flex flex-wrap gap-2">
        <input type="search" name="q" defaultValue={q} placeholder="Name, company, phone, city, product…" aria-label="Search leads" className="input max-w-xs" />
        <select name="status" defaultValue={status} aria-label="Filter by status" className="input max-w-[180px]">
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}
        </select>
        <button type="submit" className="btn-primary">Filter</button>
        {(q || status) && <Link href="/admin/leads" className="btn-outline">Clear</Link>}
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-background text-left text-xs uppercase text-slate-500">
            <tr>{["Date", "Contact", "Requirement", "City", "Reply", "Status & notes"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {leads.map((l) => {
              const hello = `Hello ${l.name}, thank you for your enquiry to Hicon Engineering${l.productType ? ` about ${l.productType}` : ""}.`;
              return (
                <tr key={l.id} className="border-t border-slate-100 align-top">
                  <td className="whitespace-nowrap px-3 py-3 text-slate-500">{formatDate(l.createdAt)}</td>
                  <td className="px-3 py-3">
                    <span className="block font-semibold">{l.name}</span>
                    <span className="block text-slate-600">{l.company}</span>
                    <span className="block">{l.phone}</span>
                    <span className="block text-xs text-slate-500">{l.email}</span>
                  </td>
                  <td className="max-w-xs px-3 py-3">
                    <span className="block font-semibold">{l.productType || l.categoryName || "General enquiry"}</span>
                    <span className="block text-xs text-slate-500">{[l.industry?.name, l.categoryName].filter(Boolean).join(" · ")}</span>
                    {(l.widthMm || l.heightMm) && <span className="block text-xs">{l.widthMm ?? "?"} × {l.heightMm ?? "?"} mm</span>}
                    {l.temperature && <span className="block text-xs">Temp: {l.temperature}</span>}
                    {l.message && <span className="mt-1 block whitespace-pre-wrap text-xs text-slate-600">{l.message}</span>}
                  </td>
                  <td className="px-3 py-3">{l.city}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <a href={whatsappLink(l.phone, hello)} target="_blank" rel="noopener noreferrer" className="block font-semibold text-emerald-700 underline">WhatsApp</a>
                    {l.email && <a href={`mailto:${l.email}?subject=${encodeURIComponent("Your Hicon quotation request")}&body=${encodeURIComponent(hello)}`} className="block font-semibold text-primary underline">Email</a>}
                  </td>
                  <td className="w-56 px-3 py-3">
                    <LeadActions key={`${l.id}-${l.updatedAt.getTime()}`} id={l.id} status={l.status} notes={l.notes} statuses={LEAD_STATUSES} readOnly={!canEdit(user.role)} />
                  </td>
                </tr>
              );
            })}
            {leads.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-500">No leads match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
