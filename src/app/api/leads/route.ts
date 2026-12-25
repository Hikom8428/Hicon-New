import { NextResponse } from "next/server";
import { assertSameOrigin, errorResponse, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { leadSchema } from "@/lib/lead-schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { enquiryText, whatsappLink } from "@/lib/whatsapp";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    if (!rateLimit(`lead:${clientIp(req)}`, 8, 10 * 60_000)) return fail(429, "Too many requests. Please try again in a few minutes.");
    const { website: _honeypot, industryId, productId, ...input } = leadSchema.parse(await req.json());

    // Ignore ids that no longer exist instead of failing the enquiry.
    const [industry, product] = await Promise.all([
      industryId ? db.industry.findUnique({ where: { id: industryId } }) : null,
      productId ? db.product.findUnique({ where: { id: productId } }) : null,
    ]);
    const lead = await db.lead.create({ data: { ...input, industryId: industry?.id ?? null, productId: product?.id ?? null } });

    const settings = await getSettings();
    const whatsappUrl = whatsappLink(settings.whatsapp, enquiryText({ ...input, industry: industry?.name }));
    return NextResponse.json({ id: lead.id, whatsappUrl }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
