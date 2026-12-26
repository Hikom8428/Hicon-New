import { z } from "zod";
import type { Field, Resource } from "./resources";
import { isSafeUrl, slugify } from "./utils";

const safeUrl = z.string().trim().max(1000).refine(isSafeUrl, "Use a /path or an http(s) URL");

function fieldSchema(field: Field): z.ZodTypeAny {
  const str = () => {
    const base = z.string().trim().max(field.max ?? 500, `Keep this under ${field.max ?? 500} characters`);
    return field.required ? base.min(1, "This field is required") : base;
  };
  switch (field.type) {
    case "boolean": return z.boolean();
    case "number": {
      const num = z.coerce.number().int().min(field.min ?? 0).max(field.max ?? 100_000_000);
      // A blank optional number stays empty; coercion alone would turn it into 0.
      return field.required ? num : z.preprocess((v) => (v === "" || v == null ? null : v), num.nullable());
    }
    case "select": return z.enum(field.options as [string, ...string[]]);
    case "relation": return field.required ? z.string().min(1, "Choose an option").max(40) : z.string().max(40);
    case "multirelation": return z.array(z.string().max(40)).max(500);
    case "image":
    case "file":
    case "url": return field.required ? safeUrl.refine((v) => v !== "", "This field is required") : safeUrl;
    case "specs":
      return z.array(z.object({ label: z.string().trim().min(1, "Label is required").max(80), value: z.string().trim().min(1, "Value is required").max(200) })).max(40);
    case "images":
      return z.array(z.object({ url: safeUrl.refine((v) => v !== "", "Image URL is required"), alt: z.string().trim().max(200) })).max(20);
    case "files":
      return z.array(z.object({
        type: z.enum(["DATASHEET", "BROCHURE", "CAD"]),
        label: z.string().trim().max(120),
        url: safeUrl.refine((v) => v !== "", "File is required"),
      })).max(20);
    default: return str();
  }
}

export function resourceSchema(resource: Resource) {
  return z.object(Object.fromEntries(resource.fields.map((f) => [f.name, fieldSchema(f)])));
}

/** Parses a request body; `partial` validates only the keys that were sent (used by toggles). */
export function parseResource(resource: Resource, body: unknown, partial = false): Record<string, unknown> {
  const raw: Record<string, unknown> = { ...(body as Record<string, unknown>) };
  for (const field of resource.fields) {
    if (field.slugFrom && (!partial || field.name in raw)) {
      raw[field.name] = slugify(String(raw[field.name] || raw[field.slugFrom] || ""));
    }
  }
  const schema = resourceSchema(resource);
  const data = (partial ? schema.partial() : schema).parse(raw) as Record<string, unknown>;
  for (const field of resource.fields) {
    if (field.slugFrom && field.name in data && !data[field.name]) {
      throw new z.ZodError([{ code: "custom", path: [field.name], message: "Could not build a slug; enter one manually.", input: "" }]);
    }
  }
  return data;
}
