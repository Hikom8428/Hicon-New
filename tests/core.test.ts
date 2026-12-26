import assert from "node:assert/strict";
import { test } from "node:test";
import { COMPARISONS } from "../src/lib/comparisons";
import { countAt } from "../src/lib/countup";
import { toCsv } from "../src/lib/csv";
import { CATEGORY_COPY } from "../src/lib/locations";
import { buildProductFaqs, FAQ_RULES } from "../src/lib/product-faq";
import { aggregateRatingSchema, blogPostingSchema, productSchema, reviewSchema, testimonialRatingSchemas } from "../src/lib/schema";
import { cleanPath } from "../src/lib/seo";
import { leadSchema } from "../src/lib/lead-schema";
import { parseResource } from "../src/lib/resource-schema";
import { RESOURCES } from "../src/lib/resources";
import { isSafeUrl } from "../src/lib/utils";
import { whatsappLink } from "../src/lib/whatsapp";

test("counter always finishes on its target, never stuck at zero", () => {
  for (const target of [1, 15, 95, 1200]) {
    assert.equal(countAt(target, 1600, 1600), target);
    assert.equal(countAt(target, 99_999, 1600), target); // throttled background tab
    assert.equal(countAt(target, Number.NaN, 1600), target);
    assert.equal(countAt(target, 10, 0), target);
    assert.equal(countAt(target, -5, 1600), 0);
    assert.ok(countAt(target, 800, 1600) > 0);
  }
});

const lead = {
  name: "Test Buyer", company: "", phone: "+91 98765 43210", email: "", city: "Pune", message: "",
  industryId: "", categoryName: "", productType: "", productId: "", widthMm: "1500", heightMm: "", temperature: "",
};

test("lead validation", () => {
  const ok = leadSchema.parse(lead);
  assert.equal(ok.widthMm, 1500);
  assert.equal(ok.heightMm, null);
  assert.equal(leadSchema.safeParse({ ...lead, phone: "abc" }).success, false);
  assert.equal(leadSchema.safeParse({ ...lead, website: "spam.example" }).success, false);
  assert.equal(leadSchema.safeParse({ ...lead, widthMm: "-3" }).success, false);
});

test("CSV quoting and formula injection guard", () => {
  assert.equal(toCsv([["a,b", 'say "hi"', "=1+1", "+91 9", -5]]), '"a,b","say ""hi""",\'=1+1,\'+91 9,-5');
});

test("CMS input: slugs, partial updates, unsafe URLs", () => {
  const category = RESOURCES.categories;
  assert.equal(parseResource(category, { name: "Cold & Dry", slug: "", description: "", active: true }).slug, "cold-and-dry");
  assert.deepEqual(parseResource(category, { active: false }, true), { active: false });
  assert.throws(() => parseResource(RESOURCES.clients, { name: "x", logoUrl: "javascript:alert(1)", website: "", active: true }));
  assert.equal(isSafeUrl("//evil.example"), false);
  assert.equal(isSafeUrl("/uploads/a.pdf"), true);
});

test("WhatsApp links", () => {
  assert.equal(whatsappLink("076699 54777"), "https://wa.me/917669954777");
  assert.equal(whatsappLink("+91 76699 54777", "a b"), "https://wa.me/917669954777?text=a%20b");
});

test("SEO: canonical paths are clean and schema omits missing data", () => {
  assert.equal(cleanPath("/products/?category=x#top"), "/products");
  assert.equal(cleanPath("/"), "/");
  const bare = productSchema({ slug: "a", name: "A", summary: "S", category: { name: "C" }, images: [], tempRange: "", thickness: "", insulationCore: "", operation: "" });
  assert.equal("image" in bare, false);
  assert.equal("additionalProperty" in bare, false);
  const post = blogPostingSchema({ slug: "p", title: "P", excerpt: "E", thumbnail: "", publishedAt: null, updatedAt: new Date(0) }, "Co");
  assert.equal("datePublished" in post, false);
  assert.equal("image" in post, false);
});

test("product FAQs come only from filled fields", () => {
  assert.deepEqual(Object.keys(FAQ_RULES), Object.keys(CATEGORY_COPY));
  for (const c of COMPARISONS) assert.ok(c.categorySlug in CATEGORY_COPY);
  const empty = { name: "A", tempRange: "", thickness: "", insulationCore: "", operation: "", finish: "", specs: [] };
  assert.deepEqual(buildProductFaqs(empty, { slug: "docking" }), []);
  assert.deepEqual(buildProductFaqs({ ...empty, finish: "Steel" }, { slug: "unknown" }), []);
  const one = buildProductFaqs({ ...empty, specs: [{ label: "Types", value: "Cushion" }] }, { slug: "docking" });
  assert.deepEqual(one.map((f) => f.answer), ["Types listed for A: Cushion."]);
});

test("ratings: no schema until a real rating exists", () => {
  const unrated = { author: "A", quote: "Q", rating: null };
  assert.deepEqual(testimonialRatingSchemas([], "Co"), []);
  assert.deepEqual(testimonialRatingSchemas([unrated, unrated], "Co"), []);

  const mixed = testimonialRatingSchemas([unrated, { author: "B", quote: "Good", rating: 4 }, { author: "C", quote: "Great", rating: 5 }], "Co");
  assert.deepEqual(mixed.map((n) => n["@type"]), ["Review", "Review", "Organization"]);

  assert.deepEqual(aggregateRatingSchema([5, 4, 4]), { "@type": "AggregateRating", ratingValue: 4.3, reviewCount: 3, bestRating: 5, worstRating: 1 });
  const review = reviewSchema({ author: "B", quote: "Good", rating: 4 });
  assert.equal(review.author.name, "B");
  assert.equal(review.reviewBody, "Good");
  assert.equal(review.reviewRating.ratingValue, 4);
});

test("CMS input: testimonial rating is optional and limited to 1-5", () => {
  const base = { author: "A", designation: "", company: "", quote: "Q", active: true };
  const parse = (rating: unknown) => parseResource(RESOURCES.testimonials, { ...base, rating }).rating;
  assert.equal(parse(""), null);
  assert.equal(parse(null), null);
  assert.equal(parse(undefined), null);
  assert.equal(parse("4"), 4);
  for (const bad of [0, 6, 4.5, "x"]) assert.throws(() => parse(bad));
  assert.deepEqual(parseResource(RESOURCES.testimonials, { active: false }, true), { active: false });
});
