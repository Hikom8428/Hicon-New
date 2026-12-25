import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminRoute, EDIT_ROLES, HttpError } from "@/lib/api";
import { getResource, type ResourceKey } from "@/lib/resources";
import { reorderRecords } from "@/lib/resource-db";

type Ctx = { params: Promise<{ resource: string }> };
const schema = z.object({ ids: z.array(z.string().min(1).max(40)).min(1).max(1000) });

export const POST = adminRoute<Ctx>(EDIT_ROLES, async (req, ctx) => {
  const { resource } = await ctx.params;
  if (!getResource(resource)?.orderable) throw new HttpError(404, "This resource cannot be reordered.");
  await reorderRecords(resource as ResourceKey, schema.parse(await req.json()).ids);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
});
