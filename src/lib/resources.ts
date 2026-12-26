// Client-safe description of every CMS resource. The admin forms, tables,
// Zod schemas and API routes are all derived from this one file.

export type FieldType =
  | "text" | "textarea" | "markdown" | "number" | "boolean" | "select" | "relation" | "multirelation"
  | "image" | "file" | "url" | "specs" | "images" | "files";

export type OptionSource = "categories" | "industries" | "products" | "blogCategories" | "projects";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  /** Lower bound for numbers. */
  min?: number;
  /** Longest text, or largest number. */
  max?: number;
  help?: string;
  options?: string[];
  source?: OptionSource;
  /** Fill from this field when left blank (slugs). */
  slugFrom?: string;
  default?: string | number | boolean;
}

export interface Resource {
  label: string;
  singular: string;
  fields: Field[];
  titleField: string;
  columns: { name: string; label: string }[];
  toggles: string[];
  orderable: boolean;
  search: string[];
}

const slug = (from: string): Field => ({ name: "slug", label: "URL slug", type: "text", slugFrom: from, max: 80, help: "Leave blank to generate automatically." });
const active: Field = { name: "active", label: "Active (visible on website)", type: "boolean", default: true };
const seo: Field[] = [
  { name: "seoTitle", label: "SEO meta title", type: "text", max: 70, help: "Up to 70 characters. Falls back to the name." },
  { name: "seoDescription", label: "SEO meta description", type: "textarea", max: 170, help: "Up to 170 characters. Falls back to the summary." },
];

export const RESOURCES = {
  products: {
    label: "Products", singular: "product", titleField: "name", orderable: true, toggles: ["featured", "active"],
    search: ["name", "slug", "category.name"],
    columns: [{ name: "name", label: "Name" }, { name: "category.name", label: "Category" }, { name: "badge", label: "Badge" }],
    fields: [
      { name: "name", label: "Product name", type: "text", required: true, max: 120 },
      slug("name"),
      { name: "categoryId", label: "Category", type: "relation", source: "categories", required: true },
      { name: "summary", label: "Short summary", type: "textarea", required: true, max: 300 },
      { name: "description", label: "Full description (Markdown)", type: "markdown", required: true, max: 20000 },
      { name: "badge", label: "Spec badge", type: "text", max: 40, help: "e.g. +25°C to -40°C or 50–150 mm" },
      { name: "tempRange", label: "Temperature range", type: "text", max: 80 },
      { name: "thickness", label: "Thickness", type: "text", max: 80 },
      { name: "insulationCore", label: "Insulation core", type: "text", max: 80, help: "PUF, PIR, Rockwool…" },
      { name: "operation", label: "Door operation", type: "text", max: 80, help: "Manual / Automatic. Leave blank for panels." },
      { name: "finish", label: "Material / finish", type: "text", max: 160 },
      { name: "specs", label: "Additional specifications", type: "specs" },
      { name: "images", label: "Images", type: "images", help: "The first image is used on cards." },
      { name: "files", label: "Datasheets, brochures and CAD drawings", type: "files" },
      { name: "industryIds", label: "Industries", type: "multirelation", source: "industries" },
      { name: "featured", label: "Featured", type: "boolean", default: false },
      active,
      ...seo,
    ],
  },
  categories: {
    label: "Categories", singular: "category", titleField: "name", orderable: true, toggles: ["active"], search: ["name", "slug"],
    columns: [{ name: "name", label: "Name" }, { name: "slug", label: "Slug" }],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      slug("name"),
      { name: "description", label: "Description", type: "textarea", max: 400 },
      active,
    ],
  },
  industries: {
    label: "Industries", singular: "industry", titleField: "name", orderable: true, toggles: ["active"], search: ["name", "slug"],
    columns: [{ name: "name", label: "Name" }, { name: "summary", label: "Summary" }],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      slug("name"),
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 300 },
      { name: "description", label: "Description (Markdown)", type: "markdown", required: true, max: 10000 },
      { name: "image", label: "Image", type: "image" },
      { name: "productIds", label: "Linked products", type: "multirelation", source: "products" },
      active,
    ],
  },
  services: {
    label: "Services", singular: "service", titleField: "title", orderable: true, toggles: ["active"], search: ["title"],
    columns: [{ name: "title", label: "Title" }, { name: "summary", label: "Summary" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 100 },
      slug("title"),
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 300 },
      { name: "description", label: "Description (Markdown)", type: "markdown", required: true, max: 10000 },
      active,
    ],
  },
  projects: {
    label: "Projects & Case Studies", singular: "project", titleField: "title", orderable: true, toggles: ["featured", "active"],
    search: ["title", "client", "location"],
    columns: [{ name: "title", label: "Title" }, { name: "location", label: "Location" }, { name: "industry.name", label: "Industry" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      slug("title"),
      { name: "industryId", label: "Industry", type: "relation", source: "industries" },
      { name: "client", label: "Client", type: "text", max: 120 },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "year", label: "Year", type: "text", max: 10 },
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 400 },
      { name: "image", label: "Cover image", type: "image" },
      { name: "isCaseStudy", label: "Show as case study (Problem → Solution → Outcome)", type: "boolean", default: false },
      { name: "problem", label: "Problem", type: "textarea", max: 2000 },
      { name: "solution", label: "Solution", type: "textarea", max: 2000 },
      { name: "outcome", label: "Outcome", type: "textarea", max: 2000 },
      { name: "illustrative", label: "Label as a representative scenario (not a named client project)", type: "boolean", default: false },
      { name: "featured", label: "Featured on homepage", type: "boolean", default: false },
      active,
    ],
  },
  gallery: {
    label: "Gallery & Videos", singular: "gallery item", titleField: "title", orderable: true, toggles: ["active"], search: ["title"],
    columns: [{ name: "title", label: "Title" }, { name: "type", label: "Type" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "type", label: "Type", type: "select", options: ["IMAGE", "VIDEO"], required: true, default: "IMAGE" },
      { name: "url", label: "Image / video", type: "file", required: true, help: "Upload an image or MP4, or paste a YouTube link." },
      { name: "thumbnail", label: "Video thumbnail", type: "image" },
      { name: "projectId", label: "Project", type: "relation", source: "projects" },
      active,
    ],
  },
  clients: {
    label: "Client Logos", singular: "client logo", titleField: "name", orderable: true, toggles: ["active"], search: ["name"],
    columns: [{ name: "name", label: "Name" }, { name: "logoUrl", label: "Logo" }],
    fields: [
      { name: "name", label: "Client name", type: "text", required: true, max: 120 },
      { name: "logoUrl", label: "Logo", type: "image", required: true },
      { name: "website", label: "Website", type: "url" },
      active,
    ],
  },
  testimonials: {
    label: "Testimonials", singular: "testimonial", titleField: "author", orderable: true, toggles: ["active"], search: ["author", "company"],
    columns: [{ name: "author", label: "Author" }, { name: "company", label: "Company" }],
    fields: [
      { name: "author", label: "Author", type: "text", required: true, max: 100 },
      { name: "designation", label: "Designation", type: "text", max: 100 },
      { name: "company", label: "Company", type: "text", max: 150 },
      { name: "quote", label: "Quote", type: "textarea", required: true, max: 1000 },
      { name: "rating", label: "Rating (1-5 stars, optional)", type: "number", min: 1, max: 5, help: "Optional. Enter only a rating this customer actually gave; otherwise leave blank." },
      active,
    ],
  },
  stats: {
    label: "Trust Stats", singular: "stat", titleField: "label", orderable: true, toggles: ["active"], search: ["label"],
    columns: [{ name: "label", label: "Label" }, { name: "value", label: "Value" }, { name: "suffix", label: "Suffix" }],
    fields: [
      { name: "label", label: "Label", type: "text", required: true, max: 60 },
      { name: "value", label: "Number", type: "number", required: true },
      { name: "suffix", label: "Suffix", type: "text", max: 6, help: "e.g. + or %" },
      active,
    ],
  },
  downloads: {
    label: "Downloads & Certifications", singular: "download", titleField: "title", orderable: true, toggles: ["active"], search: ["title", "kind"],
    columns: [{ name: "title", label: "Title" }, { name: "kind", label: "Type" }, { name: "fileUrl", label: "File" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "description", label: "Description", type: "textarea", max: 400 },
      { name: "kind", label: "Type", type: "select", options: ["CATALOGUE", "CERTIFICATE", "TECHNICAL"], required: true, default: "TECHNICAL" },
      { name: "fileUrl", label: "File (PDF / CAD)", type: "file", help: "Without a file the entry shows as 'available on request'." },
      { name: "isMaster", label: "This is the master catalogue (used by the homepage button)", type: "boolean", default: false },
      active,
    ],
  },
  posts: {
    label: "Blog Posts", singular: "post", titleField: "title", orderable: false, toggles: [], search: ["title", "slug", "status"],
    columns: [{ name: "title", label: "Title" }, { name: "category.name", label: "Category" }, { name: "status", label: "Status" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      slug("title"),
      { name: "categoryId", label: "Category", type: "relation", source: "blogCategories" },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED"], required: true, default: "DRAFT" },
      { name: "excerpt", label: "Excerpt", type: "textarea", required: true, max: 400 },
      { name: "thumbnail", label: "Thumbnail", type: "image" },
      { name: "content", label: "Content (Markdown)", type: "markdown", required: true, max: 50000 },
      ...seo,
    ],
  },
  "blog-categories": {
    label: "Blog Categories", singular: "blog category", titleField: "name", orderable: true, toggles: [], search: ["name"],
    columns: [{ name: "name", label: "Name" }, { name: "slug", label: "Slug" }],
    fields: [{ name: "name", label: "Name", type: "text", required: true, max: 80 }, slug("name")],
  },
} satisfies Record<string, Resource>;

export type ResourceKey = keyof typeof RESOURCES;

export function getResource(key: string): Resource | null {
  return Object.prototype.hasOwnProperty.call(RESOURCES, key) ? RESOURCES[key as ResourceKey] : null;
}
