import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, EDIT_ROLES } from "@/lib/api";
import { db } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ status: z.enum(["NEW", "CONTACTED", "QUOTED", "CLOSED"]).optional(), notes: z.string().max(4000).optional() });

export const PATCH = adminRoute<Ctx>(EDIT_ROLES, async (req, ctx) => {
  const { id } = await ctx.params;
  await db.lead.update({ where: { id }, data: schema.parse(await req.json()) });
  return NextResponse.json({ ok: true });
});

export const DELETE = adminRoute<Ctx>(EDIT_ROLES, async (_req, ctx) => {
  const { id } = await ctx.params;
  await db.lead.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
