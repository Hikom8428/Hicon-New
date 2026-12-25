import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

const byOrder = { order: "asc" } as const;

export const cardInclude = {
  category: true,
  images: { orderBy: byOrder, take: 1 },
} satisfies Prisma.ProductInclude;

export type CardProduct = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export function getProducts(where: Prisma.ProductWhereInput = {}, take?: number) {
  return db.product.findMany({
    where: { AND: [{ active: true, category: { active: true } }, where] },
    include: cardInclude,
    orderBy: [{ category: { order: "asc" } }, byOrder],
    take,
  });
}

export const getIndustries = cache(() => db.industry.findMany({ where: { active: true }, orderBy: byOrder }));

export const getCategoriesWithProducts = cache(() =>
  db.category.findMany({
    where: { active: true },
    orderBy: byOrder,
    include: { products: { where: { active: true }, orderBy: byOrder, select: { id: true, name: true, slug: true } } },
  }),
);

export const getMasterCatalogue = cache(async () => {
  const item = await db.download.findFirst({ where: { isMaster: true, active: true, fileUrl: { not: "" } } });
  return item?.fileUrl ?? null;
});
