import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminRoute, ALL_ROLES, EDIT_ROLES, HttpError } from "@/lib/api";
import { getResource, type ResourceKey } from "@/lib/resources";
import { deleteRecord, getRecord, updateRecord } from "@/lib/resource-db";
import { parseResource } from "@/lib/resource-schema";

type Ctx = { params: Promise<{ resource: string; id: string }> };

async function resolve(ctx: Ctx) {
  const { resource, id } = await ctx.params;
  const config = getResource(resource);
  if (!config) throw new HttpError(404, "Unknown resource.");
  return { key: resource as ResourceKey, id, config };
}

export const GET = adminRoute<Ctx>(ALL_ROLES, async (_req, ctx) => {
  const { key, id } = await resolve(ctx);
  const record = await getRecord(key, id);
  if (!record) throw new HttpError(404, "Record not found.");
  return NextResponse.json({ item: record });
});

export const PATCH = adminRoute<Ctx>(EDIT_ROLES, async (req, ctx) => {
  const { key, id, config } = await resolve(ctx);
  await updateRecord(key, id, parseResource(config, await req.json(), true));
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
});

export const DELETE = adminRoute<Ctx>(EDIT_ROLES, async (_req, ctx) => {
  const { key, id } = await resolve(ctx);
  await deleteRecord(key, id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
});
