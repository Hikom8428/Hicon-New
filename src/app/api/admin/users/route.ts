import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, ADMIN_ONLY } from "@/lib/api";
import { db } from "@/lib/db";
import { passwordSchema } from "@/lib/password";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(150),
  role: z.enum(["ADMIN", "EDITOR", "VIEWER"]),
  password: passwordSchema,
});

export const POST = adminRoute<unknown>(ADMIN_ONLY, async (req) => {
  const { password, ...data } = schema.parse(await req.json());
  const user = await db.adminUser.create({ data: { ...data, passwordHash: await bcrypt.hash(password, 12) } });
  return NextResponse.json({ id: user.id }, { status: 201 });
});
