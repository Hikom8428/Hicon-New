import "server-only";
import { db } from "./db";
import type { OptionSource, ResourceKey } from "./resources";

// Prisma delegates share this shape but not a common type, hence the narrow interface.
interface Delegate {
  findMany(args?: unknown): Promise<Record<string, unknown>[]>;
  findUnique(args: unknown): Promise<Record<string, unknown> | null>;
  create(args: unknown): Promise<{ id: string }>;
  update(args: unknown): Promise<{ id: string }>;
  delete(args: unknown): Promise<unknown>;
  aggregate(args: unknown): Promise<{ _max: { order: number | null } }>;
}

const MODELS: Record<ResourceKey, unknown> = {
  products: db.product,
  categories: db.category,
  industries: db.industry,
  services: db.service,
  projects: db.project,
  gallery: db.galleryItem,
  clients: db.clientLogo,
  testimonials: db.testimonial,
  stats: db.stat,
  downloads: db.download,
  posts: db.blogPost,
  "blog-categories": db.blogCategory,
};

const model = (key: ResourceKey) => MODELS[key] as Delegate;
const byOrder = { order: "asc" } as const;

const LIST_INCLUDE: Partial<Record<ResourceKey, object>> = {
  products: { category: true },
  projects: { industry: true },
  posts: { category: true },
};

export async function listRecords(key: ResourceKey) {
  return model(key).findMany({
    orderBy: key === "posts" ? { updatedAt: "desc" } : byOrder,
    include: LIST_INCLUDE[key],
  });
}

/** A record flattened into the shape the admin form edits. */
export async function getRecord(key: ResourceKey, id: string) {
  const include =
    key === "products"
      ? { specs: { orderBy: byOrder }, images: { orderBy: byOrder }, files: { orderBy: byOrder }, industries: { select: { id: true } } }
      : key === "industries"
        ? { products: { select: { id: true } } }
        : undefined;
  const record = await model(key).findUnique({ where: { id }, include });
  if (!record) return null;
  if (key === "products") record.industryIds = (record.industries as { id: string }[]).map((i) => i.id);
  if (key === "industries") record.productIds = (record.products as { id: string }[]).map((p) => p.id);
  return record;
}

function toPrisma(key: ResourceKey, input: Record<string, unknown>, mode: "create" | "update") {
  const data: Record<string, unknown> = { ...input };
  const link = (ids: unknown) => {
    const refs = (ids as string[]).map((id) => ({ id }));
    return mode === "create" ? { connect: refs } : { set: refs };
  };
  const replace = (rows: unknown) => {
    const create = (rows as object[]).map((row, order) => ({ ...row, order }));
    return mode === "create" ? { create } : { deleteMany: {}, create };
  };

  for (const relation of ["industryId", "projectId"]) if (data[relation] === "") data[relation] = null;
  if (key === "posts" && data.categoryId === "") data.categoryId = null;

  // Relations are written through `connect` so that they can be mixed with nested writes.
  if (key === "products") {
    if ("categoryId" in data) {
      data.category = { connect: { id: data.categoryId } };
      delete data.categoryId;
    }
    if ("industryIds" in data) {
      data.industries = link(data.industryIds);
      delete data.industryIds;
    }
    for (const nested of ["specs", "images", "files"]) if (nested in data) data[nested] = replace(data[nested]);
  }
  if (key === "industries" && "productIds" in data) {
    data.products = link(data.productIds);
    delete data.productIds;
  }
  return data;
}

async function afterWrite(key: ResourceKey, id: string, input: Record<string, unknown>) {
  if (key === "downloads" && input.isMaster === true) {
    await db.download.updateMany({ where: { id: { not: id } }, data: { isMaster: false } });
  }
  if (key === "posts" && input.status === "PUBLISHED") {
    await db.blogPost.updateMany({ where: { id, publishedAt: null }, data: { publishedAt: new Date() } });
  }
}

export async function createRecord(key: ResourceKey, input: Record<string, unknown>) {
  const data = toPrisma(key, input, "create");
  if (key !== "posts") {
    const max = await model(key).aggregate({ _max: { order: true } });
    data.order = (max._max.order ?? -1) + 1;
  }
  const record = await model(key).create({ data });
  await afterWrite(key, record.id, input);
  return record;
}

export async function updateRecord(key: ResourceKey, id: string, input: Record<string, unknown>) {
  const record = await model(key).update({ where: { id }, data: toPrisma(key, input, "update") });
  await afterWrite(key, record.id, input);
  return record;
}

export async function deleteRecord(key: ResourceKey, id: string) {
  await model(key).delete({ where: { id } });
}

export async function reorderRecords(key: ResourceKey, ids: string[]) {
  // Raw delegates are used so every update runs inside one transaction.
  await db.$transaction(ids.map((id, order) => (MODELS[key] as typeof db.product).update({ where: { id }, data: { order } })));
}

export async function loadOptions(source: OptionSource): Promise<{ value: string; label: string }[]> {
  if (source === "projects") {
    const rows = await db.project.findMany({ orderBy: byOrder, select: { id: true, title: true } });
    return rows.map((r) => ({ value: r.id, label: r.title }));
  }
  const rows =
    source === "categories" ? await db.category.findMany({ orderBy: byOrder })
    : source === "industries" ? await db.industry.findMany({ orderBy: byOrder })
    : source === "products" ? await db.product.findMany({ orderBy: [{ category: { order: "asc" } }, byOrder] })
    : await db.blogCategory.findMany({ orderBy: byOrder });
  return rows.map((r) => ({ value: r.id, label: r.name }));
}
