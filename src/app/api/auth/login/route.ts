import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, errorResponse, fail } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(150), password: z.string().min(1).max(200) });
// Compared against when the email is unknown so response time does not reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const { email, password } = schema.parse(await req.json());
    const window = 15 * 60_000;
    if (!rateLimit(`login-ip:${clientIp(req)}`, 30, window) || !rateLimit(`login:${email}`, 8, window)) {
      return fail(429, "Too many sign-in attempts. Wait 15 minutes and try again.");
    }
    const user = await db.adminUser.findUnique({ where: { email } });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok || !user.active) return fail(401, "Incorrect email or password.");
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
