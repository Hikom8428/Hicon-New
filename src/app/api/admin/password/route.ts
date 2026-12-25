import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, ALL_ROLES, HttpError } from "@/lib/api";
import { db } from "@/lib/db";
import { passwordSchema } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: passwordSchema });

export const POST = adminRoute<unknown>(ALL_ROLES, async (req, _ctx, me) => {
  if (!rateLimit(`password:${me.id}`, 8, 15 * 60_000)) throw new HttpError(429, "Too many attempts. Try again later.");
  const { currentPassword, newPassword } = schema.parse(await req.json());
  const user = await db.adminUser.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new HttpError(400, "Current password is incorrect.");
  await db.$transaction([
    db.adminUser.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(newPassword, 12) } }),
    // Sign out every other device.
    db.session.deleteMany({ where: { userId: me.id, id: { not: me.sessionId } } }),
  ]);
  return NextResponse.json({ ok: true });
});
