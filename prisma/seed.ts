import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { datasheetPdf } from "./pdf";
import { seedContent } from "./seed-content";
import { CATEGORIES, PRODUCTS } from "./seed-products";

const db = new PrismaClient();
const image = (name: string) => `/images/products/${name}${name.includes(".") ? "" : ".jpg"}`;
const CONTACT = "Hicon Engineering, Greater Noida | +91 76699 54777 | hicon@hicon.co.in | hicon.co.in";

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@hicon.co.in").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "Hicon@Admin2026";
  const existing = await db.adminUser.findUnique({ where: { email } });
  if (existing) return console.log(`Admin ${email} already exists (password left unchanged).`);
  // Never re-create the default account once other admins exist (it may have been deleted on purpose).
  if ((await db.adminUser.count({ where: { role: "ADMIN" } })) > 0) return console.log("An admin account already exists; skipping.");
  await db.adminUser.create({ data: { email, name: "Site Administrator", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) } });
  console.log(`Created admin ${email}`);
}

/** Written to /public/files and committed, so they also exist on hosts without a writable disk. */
async function writeDatasheets() {
  const dir = path.join(process.cwd(), "public", "files", "datasheets");
  await mkdir(dir, { recursive: true });
  for (const p of PRODUCTS) {
    const rows = ([
      ["Temperature range", p.tempRange], ["Thickness", p.thickness], ["Insulation core", p.insulationCore],
      ["Door operation", p.operation], ["Material / finish", p.finish], ...p.specs,
    ] as [string, string | undefined][]).filter((r): r is [string, string] => Boolean(r[1]));
    await writeFile(path.join(dir, `${p.slug}.pdf`), datasheetPdf({ title: p.name, summary: p.summary, rows, footer: CONTACT }));
  }
}

async function main() {
  await seedAdmin();
  await writeDatasheets();

  const reset = process.env.SEED_RESET === "true";
  if (!reset && (await db.product.count()) > 0) {
    console.log("Content already present; not overwriting. Set SEED_RESET=true to replace CMS content (leads and users are kept).");
    return;
  }

  // Children first; leads keep their data and lose only the product/industry link.
  await db.$transaction([
    db.product.deleteMany(), db.category.deleteMany(), db.galleryItem.deleteMany(), db.project.deleteMany(), db.industry.deleteMany(),
    db.service.deleteMany(), db.stat.deleteMany(), db.testimonial.deleteMany(), db.clientLogo.deleteMany(), db.download.deleteMany(),
    db.blogPost.deleteMany(), db.blogCategory.deleteMany(), db.siteSettings.deleteMany(),
  ]);

  const industryIds = await seedContent(db);

  const categoryIds = new Map<string, string>();
  for (const [order, category] of CATEGORIES.entries()) {
    categoryIds.set(category.slug, (await db.category.create({ data: { ...category, order } })).id);
  }

  for (const [order, p] of PRODUCTS.entries()) {
    const { category, specs, images, industries, ...fields } = p;
    await db.product.create({
      data: {
        ...fields,
        order,
        category: { connect: { id: categoryIds.get(category)! } },
        industries: { connect: industries.map((slug) => ({ id: industryIds.get(slug)! })) },
        specs: { create: specs.map(([label, value], i) => ({ label, value, order: i })) },
        images: { create: images.map((name, i) => ({ url: image(name), alt: `${p.name} by Hicon`, order: i })) },
        files: { create: [{ type: "DATASHEET", label: `${p.name} datasheet`, url: `/files/datasheets/${p.slug}.pdf` }] },
      },
    });
  }

  console.log(`Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} products, ${industryIds.size} industries and site content.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
