import { adminRoute, ALL_ROLES } from "@/lib/api";
import { toCsv } from "@/lib/csv";
import { findLeads } from "@/lib/leads";

export const GET = adminRoute<unknown>(ALL_ROLES, async (req) => {
  const params = new URL(req.url).searchParams;
  const leads = await findLeads(params.get("q") ?? undefined, params.get("status") ?? undefined);
  const csv = toCsv([
    ["Date", "Status", "Name", "Company", "Phone", "Email", "City", "Industry", "Category", "Product", "Width (mm)", "Height (mm)", "Temperature", "Message", "Notes"],
    ...leads.map((l) => [
      l.createdAt.toISOString(), l.status, l.name, l.company, l.phone, l.email, l.city, l.industry?.name,
      l.categoryName, l.productType, l.widthMm, l.heightMm, l.temperature, l.message, l.notes,
    ]),
  ]);
  // BOM so Excel reads UTF-8 correctly.
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hicon-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
});
