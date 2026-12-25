import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminRoute, ALL_ROLES, EDIT_ROLES } from "@/lib/api";
import { db } from "@/lib/db";
import { settingsSchema } from "@/lib/settings-schema";

export const GET = adminRoute<unknown>(ALL_ROLES, async () =>
  NextResponse.json({ item: await db.siteSettings.findUnique({ where: { id: 1 } }) }),
);

export const PATCH = adminRoute<unknown>(EDIT_ROLES, async (req) => {
  await db.siteSettings.update({ where: { id: 1 }, data: settingsSchema.partial().parse(await req.json()) });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
});
