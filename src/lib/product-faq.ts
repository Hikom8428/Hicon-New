// Product FAQs generated only from fields stored on the product. No free text,
// so an answer can never claim more than the catalogue record does. A question
// is skipped when its field is empty.
import { CATEGORY_COPY } from "./locations";

export type Faq = { question: string; answer: string };

type ProductFields = {
  name: string;
  tempRange: string;
  thickness: string;
  insulationCore: string;
  operation: string;
  finish: string;
  specs: { label: string; value: string }[];
};

/** [field or spec label, question, answer lead] */
type Rule = [source: string, question: (name: string) => string, lead: string];

const finish: Rule = ["finish", (n) => `What material or finish options are listed for ${n}?`, "Material and finish"];

// Keyed like CATEGORY_COPY. Order is priority: the first MAX rules with data win.
export const FAQ_RULES: Record<string, Rule[]> = {
  "insulated-panels": [
    ["insulationCore", (n) => `What core material is used in ${n}?`, "Insulation core"],
    ["thickness", (n) => `Which panel thicknesses are listed for ${n}?`, "Panel thickness"],
    ["tempRange", (n) => `What temperature range is listed for ${n}?`, "Temperature range"],
    ["Application", (n) => `What applications are listed for ${n}?`, "Application"],
    ["Thermal conductivity", (n) => `What is the thermal conductivity of ${n}?`, "Thermal conductivity"],
    finish,
    ["Typical core density", (n) => `What core density is typical for ${n}?`, "Typical core density"],
  ],
  "cold-room-doors": [
    ["tempRange", (n) => `What room temperature range is listed for the ${n}?`, "Room temperature range"],
    ["operation", (n) => `What type of door operation does the ${n} use?`, "Door operation"],
    ["thickness", (n) => `What thickness is listed for the ${n}?`, "Thickness"],
    ["Heating", (n) => `What heating is listed for the ${n}?`, "Heating"],
    ["Sealing", (n) => `How does the ${n} seal?`, "Sealing"],
    ["Glazing", (n) => `What glazing is used in the ${n}?`, "Glazing"],
    ["Fitment", (n) => `How is the ${n} fitted?`, "Fitment"],
    ["insulationCore", (n) => `What is the insulation core of the ${n}?`, "Insulation core"],
    finish,
  ],
  "clean-room-ot-doors": [
    ["operation", (n) => `What type of door operation is available for ${n}?`, "Door operation"],
    ["Lead equivalence", (n) => `What lead equivalence is listed for ${n}?`, "Lead equivalence"],
    ["Sealing", (n) => `What sealing arrangement is listed for ${n}?`, "Sealing"],
    ["Activation", (n) => `What activation options are listed for ${n}?`, "Activation"],
    ["insulationCore", (n) => `What core is used in ${n}?`, "Core"],
    ["View panel", (n) => `What view panel is listed for ${n}?`, "View panel"],
    finish,
    ["thickness", (n) => `What thickness is listed for ${n}?`, "Thickness"],
  ],
  "industrial-high-speed": [
    ["operation", (n) => `What type of door operation is listed for ${n}?`, "Door operation"],
    ["Opening speed", (n) => `What opening speed is listed for ${n}?`, "Opening speed"],
    ["Swing", (n) => `What swing action is listed for ${n}?`, "Swing"],
    ["tempRange", (n) => `What temperature range is listed for ${n}?`, "Temperature range"],
    ["thickness", (n) => `What leaf thickness is listed for ${n}?`, "Leaf thickness"],
    ["Drive", (n) => `What drive is listed for ${n}?`, "Drive"],
    finish,
  ],
  docking: [
    ["Rated capacity", (n) => `What is the rated capacity of ${n}?`, "Rated capacity"],
    ["Platform width", (n) => `What platform width is listed for ${n}?`, "Platform width"],
    ["Types", (n) => `What types of ${n} are listed?`, "Types"],
    ["Track options", (n) => `What track options are listed for ${n}?`, "Track options"],
    ["operation", (n) => `What type of operation is listed for ${n}?`, "Operation"],
    ["thickness", (n) => `What section thickness is listed for ${n}?`, "Section thickness"],
    finish,
  ],
  "reefer-trucks": [
    ["tempRange", (n) => `What temperature range is listed for ${n}?`, "Temperature range"],
    ["thickness", (n) => `What wall thicknesses are listed for ${n}?`, "Wall thickness"],
    ["insulationCore", (n) => `What insulation is used in ${n}?`, "Insulation core"],
    ["Body length", (n) => `What body length is available for ${n}?`, "Body length"],
    finish,
  ],
};

const MAX = 5;
const FIELDS = ["tempRange", "thickness", "insulationCore", "operation", "finish"] as const;

export function buildProductFaqs(product: ProductFields, category: { slug: string }): Faq[] {
  // Same gate as the city pages: a category without written copy gets nothing.
  if (!Object.hasOwn(CATEGORY_COPY, category.slug)) return [];
  const values = new Map<string, string>(product.specs.map((s) => [s.label, s.value]));
  for (const field of FIELDS) values.set(field, product[field]);

  return (FAQ_RULES[category.slug] ?? [])
    .flatMap(([source, question, lead]) => {
      const value = values.get(source)?.trim().replace(/\.+$/, "");
      return value ? [{ question: question(product.name), answer: `${lead} listed for ${product.name}: ${value}.` }] : [];
    })
    .slice(0, MAX);
}
