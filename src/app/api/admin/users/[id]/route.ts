import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, ADMIN_ONLY, HttpError } from "@/lib/api";
import { db } from "@/lib/db";
import { passwordSchema } from "@/lib/password";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({
  role: z.enum(["ADMIN", "EDITOR", "VIEWER"]).optional(),
  active: z.boolean().optional(),
  password: passwordSchema.optional(),
});

// Admins cannot change or delete their own account here, so at least one admin always remains.
export const PATCH = adminRoute<Ctx>(ADMIN_ONLY, async (req, ctx, me) => {
  const { id } = await ctx.params;
  if (id === me.id) throw new HttpError(400, "You cannot change your own role or status. Use 'Change password' for your password.");
  const { password, ...data } = schema.parse(await req.json());
  await db.$transaction([
    db.adminUser.update({ where: { id }, data: { ...data, ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}) } }),
    db.session.deleteMany({ where: { userId: id } }),
  ]);
  return NextResponse.json({ ok: true });
});

export const DELETE = adminRoute<Ctx>(ADMIN_ONLY, async (_req, ctx, me) => {
  const { id } = await ctx.params;
  if (id === me.id) throw new HttpError(400, "You cannot delete your own account.");
  await db.adminUser.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
