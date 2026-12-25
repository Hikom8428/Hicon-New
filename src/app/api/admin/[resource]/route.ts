import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminRoute, ALL_ROLES, EDIT_ROLES, HttpError } from "@/lib/api";
import { getResource, type ResourceKey } from "@/lib/resources";
import { createRecord, listRecords } from "@/lib/resource-db";
import { parseResource } from "@/lib/resource-schema";

type Ctx = { params: Promise<{ resource: string }> };

export const GET = adminRoute<Ctx>(ALL_ROLES, async (_req, ctx) => {
  const { resource } = await ctx.params;
  if (!getResource(resource)) throw new HttpError(404, "Unknown resource.");
  return NextResponse.json({ items: await listRecords(resource as ResourceKey) });
});

export const POST = adminRoute<Ctx>(EDIT_ROLES, async (req, ctx) => {
  const { resource } = await ctx.params;
  const config = getResource(resource);
  if (!config) throw new HttpError(404, "Unknown resource.");
  const record = await createRecord(resource as ResourceKey, parseResource(config, await req.json()));
  revalidatePath("/", "layout");
  return NextResponse.json({ id: record.id }, { status: 201 });
});
