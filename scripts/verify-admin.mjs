// End-to-end check of auth, roles, every CMS resource, uploads, leads and settings
// against a running server. It removes everything it creates.
// Usage: node scripts/verify-admin.mjs  (ADMIN_EMAIL / ADMIN_PASSWORD override the seeded login)
import assert from "node:assert/strict";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const EMAIL = process.env.ADMIN_EMAIL ?? "admin@hicon.co.in";
const PASSWORD = process.env.ADMIN_PASSWORD ?? "Hicon@Admin2026";
const stamp = Date.now().toString(36);
let passed = 0;

async function call(path, { method = "GET", body, cookie, headers = {} } = {}) {
  const form = body instanceof FormData;
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: { ...(body && !form ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
    body: form ? body : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, headers: res.headers };
}
const ok = (name) => { passed++; console.log(`  ok  ${name}`); };
const expect = (res, status, label) => assert.equal(res.status, status, `${label}: expected ${status}, got ${res.status} ${res.text.slice(0, 200)}`);

async function login(email, password) {
  const res = await call("/api/auth/login", { method: "POST", body: { email, password } });
  expect(res, 200, `login ${email}`);
  const setCookie = res.headers.get("set-cookie");
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=lax/i);
  return setCookie.split(";")[0];
}

// --- auth gate ---
const redirect = await call("/admin/leads");
expect(redirect, 307, "anonymous admin page");
assert.match(redirect.headers.get("location"), /\/admin\/login/);
expect(await call("/api/admin/products"), 401, "anonymous API");
expect(await call("/api/admin/products", { cookie: "hicon_session=forged.token.value" }), 401, "forged cookie");
expect(await call("/api/auth/login", { method: "POST", body: { email: EMAIL, password: "wrong-password" } }), 401, "wrong password");
ok("auth gate: redirect, 401, forged cookie, wrong password");

const cookie = await login(EMAIL, PASSWORD);
const admin = (path, method, body, headers) => call(path, { method, body, cookie, headers });
expect(await admin("/api/admin/categories", "POST", { name: "x" }, { Origin: "https://evil.example" }), 403, "cross-origin write");
ok("cross-origin write rejected");

for (const page of ["", "/leads", "/settings", "/users", "/account", "/products", "/categories", "/industries", "/services", "/projects", "/gallery", "/testimonials", "/clients", "/downloads", "/posts", "/blog-categories", "/stats"]) {
  expect(await admin(`/admin${page}`), 200, `page /admin${page}`);
  if (!["", "/leads", "/settings", "/users", "/account"].includes(page)) {
    expect(await admin(`/admin${page}/new`), 200, `page /admin${page}/new`);
    const first = (await admin(`/api/admin${page}`)).json.items[0];
    if (first) expect(await admin(`/admin${page}/${first.id}`), 200, `page /admin${page}/:id`);
  }
}
ok("every admin page renders (list, new, edit)");

// --- uploads ---
const upload = async (name, bytes, c = cookie) => {
  const form = new FormData();
  form.set("file", new Blob([bytes]), name);
  return call("/api/admin/upload", { method: "POST", body: form, cookie: c });
};
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const uploaded = await upload("verify photo.png", png);
expect(uploaded, 200, "upload png");
const served = await call(uploaded.json.url);
expect(served, 200, "serve file uploaded after build");
assert.equal(served.headers.get("content-type"), "image/png");
const cad = await upload("drawing.dxf", Buffer.from("0\nSECTION\n0\nEOF\n"));
expect(cad, 200, "upload dxf");
expect(await upload("evil.html", Buffer.from("<script>")), 400, "html rejected");
expect(await upload("fake.pdf", Buffer.from("not a pdf")), 400, "content mismatch rejected");
expect(await call("/uploads/..%2f..%2f.env"), 404, "path traversal");
ok("uploads: image + CAD stored and served; bad types and traversal rejected");

// --- generic CRUD for every resource ---
const categories = (await admin("/api/admin/categories")).json.items;
const industries = (await admin("/api/admin/industries")).json.items;
const name = `Verify ${stamp}`;
const cases = {
  categories: { name, slug: "", description: "d", active: true },
  industries: { name, slug: "", summary: "s", description: "d", image: uploaded.json.url, productIds: [], active: true },
  services: { title: name, slug: "", summary: "s", description: "d", active: true },
  projects: { title: name, slug: "", industryId: industries[0].id, client: "", location: "", year: "2026", summary: "s", image: "", isCaseStudy: true, problem: "p", solution: "s", outcome: "o", illustrative: false, featured: false, active: true },
  gallery: { title: name, type: "VIDEO", url: "https://www.youtube.com/watch?v=aaaaaaaaaaa", thumbnail: "", projectId: "", active: true },
  clients: { name, logoUrl: uploaded.json.url, website: "", active: true },
  testimonials: { author: name, designation: "", company: "", quote: "q", active: true },
  stats: { label: name.slice(0, 40), value: 7, suffix: "+", active: true },
  downloads: { title: name, description: "", kind: "TECHNICAL", fileUrl: cad.json.url, isMaster: false, active: true },
  "blog-categories": { name, slug: "" },
  posts: { title: name, slug: "", categoryId: "", status: "DRAFT", excerpt: "e", thumbnail: "", content: "## Hello <script>alert(1)</script>", seoTitle: "", seoDescription: "" },
  products: {
    name, slug: "", categoryId: categories[0].id, summary: "s", description: "d", badge: "b", tempRange: "", thickness: "", insulationCore: "", operation: "", finish: "",
    specs: [{ label: "Density", value: "40" }], images: [{ url: uploaded.json.url, alt: "a" }], files: [{ type: "CAD", label: "CAD", url: cad.json.url }],
    industryIds: [industries[0].id], featured: false, active: true, seoTitle: "SEO title check", seoDescription: "SEO description check",
  },
};

for (const [resource, body] of Object.entries(cases)) {
  const created = await admin(`/api/admin/${resource}`, "POST", body);
  expect(created, 201, `create ${resource}`);
  const url = `/api/admin/${resource}/${created.json.id}`;
  const key = "title" in body ? "title" : "author" in body ? "author" : "label" in body ? "label" : "name";
  expect(await admin(url, "PATCH", { ...body, [key]: `${body[key]} u`.slice(0, 40) }), 200, `update ${resource}`);
  assert.equal((await admin(url)).json.item[key], `${body[key]} u`.slice(0, 40), `${resource} persisted`);
  if ("active" in body) {
    expect(await admin(url, "PATCH", { active: false }), 200, `toggle ${resource}`);
    assert.equal((await admin(url)).json.item.active, false);
  }
  if (resource !== "posts") {
    const ids = (await admin(`/api/admin/${resource}`)).json.items.map((i) => i.id);
    expect(await admin(`/api/admin/${resource}/reorder`, "POST", { ids: [created.json.id, ...ids.filter((i) => i !== created.json.id)] }), 200, `reorder ${resource}`);
    assert.equal((await admin(`/api/admin/${resource}`)).json.items[0].id, created.json.id);
    expect(await admin(`/api/admin/${resource}/reorder`, "POST", { ids }), 200, `restore order ${resource}`);
  }
  if (resource === "products") {
    await admin(url, "PATCH", { active: true });
    const slug = (await admin(url)).json.item.slug;
    const page = await call(`/products/${slug}`);
    expect(page, 200, "new product is public");
    for (const needle of ["SEO title check", "SEO description check", "Density", cad.json.url]) assert.ok(page.text.includes(needle), `product page shows ${needle}`);
    const record = (await admin(url)).json.item;
    assert.equal(record.specs.length, 1);
    assert.equal(record.files.length, 1);
    assert.deepEqual(record.industryIds, [industries[0].id]);
    expect(await admin(`/api/admin/categories/${categories[0].id}`, "DELETE"), 409, "category in use cannot be deleted");
  }
  if (resource === "posts") {
    const slug = (await admin(url)).json.item.slug;
    expect(await call(`/blog/${slug}`), 404, "draft hidden");
    expect(await admin(url, "PATCH", { status: "PUBLISHED" }), 200, "publish");
    const page = await call(`/blog/${slug}`);
    expect(page, 200, "published post visible");
    assert.ok(!page.text.includes("<script>alert(1)</script>"), "raw HTML is not rendered");
  }
  expect(await admin(url, "DELETE"), 200, `delete ${resource}`);
  expect(await admin(url), 404, `${resource} gone`);
  ok(`CRUD ${resource}`);
}
expect(await admin("/api/admin/products", "POST", { name: "" }), 422, "validation");
ok("invalid input rejected with 422");

// --- leads ---
const lead = { name: `=Lead ${stamp}`, company: "Acme, Ltd", phone: "+91 98765 43210", email: "buyer@example.com", city: "Pune", message: "two doors", industryId: industries[0].id, categoryName: "Cold Room Doors", productType: "Freezer Hinged Door", productId: "", widthMm: 1200, heightMm: 2100, temperature: "-18C" };
const sent = await call("/api/leads", { method: "POST", body: lead });
expect(sent, 201, "submit lead");
assert.match(sent.json.whatsappUrl, /^https:\/\/wa\.me\/917669954777\?text=/);
expect(await call("/api/leads", { method: "POST", body: { ...lead, phone: "x" } }), 422, "bad lead");
assert.ok((await admin(`/admin/leads?q=${stamp}`)).text.includes("Freezer Hinged Door"), "lead listed and searchable");
expect(await admin(`/api/admin/leads/${sent.json.id}`, "PATCH", { status: "QUOTED", notes: "n" }), 200, "lead status");
const csv = await admin(`/api/admin/leads/export?q=${stamp}&status=QUOTED`);
expect(csv, 200, "csv");
assert.ok(csv.text.includes(`'=Lead ${stamp}`) && csv.text.includes('"Acme, Ltd"'), "csv escaped");
expect(await call("/api/admin/leads/export"), 401, "csv needs login");
expect(await admin(`/api/admin/leads/${sent.json.id}`, "DELETE"), 200, "delete lead");
ok("leads: submit, WhatsApp link, search, status, CSV, delete");

// --- settings ---
const before = (await admin("/api/admin/settings")).json.item;
expect(await admin("/api/admin/settings", "PATCH", { heroTitle: `Hero ${stamp}`, colorAccent: "#123456", showClients: false }), 200, "save settings");
const home = await call("/");
assert.ok(home.text.includes(`Hero ${stamp}`) && home.text.includes("--color-accent:18 52 86") && !home.text.includes('aria-label="Our clients"'));
expect(await admin("/api/admin/settings", "PATCH", { colorAccent: "red;}</style>" }), 422, "bad colour");
expect(await admin("/api/admin/settings", "PATCH", { heroTitle: before.heroTitle, colorAccent: before.colorAccent, showClients: before.showClients }), 200, "restore settings");
ok("settings change the live homepage (title, theme colour, section toggle)");

// --- users and roles ---
const me = (await admin("/admin/account")).status;
assert.equal(me, 200);
for (const role of ["EDITOR", "VIEWER"]) {
  const email = `${role.toLowerCase()}-${stamp}@example.com`;
  const created = await admin("/api/admin/users", "POST", { name: role, email, role, password: "Temporary-pass1" });
  expect(created, 201, `add ${role}`);
  const c = await login(email, "Temporary-pass1");
  expect(await call("/api/admin/products", { cookie: c }), 200, `${role} reads`);
  const write = await call("/api/admin/categories", { method: "POST", cookie: c, body: cases.categories });
  expect(write, role === "EDITOR" ? 201 : 403, `${role} write`);
  if (role === "EDITOR") await admin(`/api/admin/categories/${write.json.id}`, "DELETE");
  else expect(await upload("v.png", png, c), 403, "viewer cannot upload");
  expect(await call("/api/admin/users", { method: "POST", cookie: c, body: {} }), 403, `${role} cannot manage users`);
  expect(await call("/api/admin/password", { method: "POST", cookie: c, body: { currentPassword: "Temporary-pass1", newPassword: "Another-pass22" } }), 200, "change password");
  await login(email, "Another-pass22");
  expect(await admin(`/api/admin/users/${created.json.id}`, "PATCH", { active: false }), 200, "deactivate");
  expect(await call("/api/admin/products", { cookie: c }), 401, "deactivated user's session is revoked");
  expect(await admin(`/api/admin/users/${created.json.id}`, "DELETE"), 200, "delete user");
  ok(`${role} role enforced, password change, revocation`);
}

expect(await admin("/api/auth/logout", "POST"), 200, "logout");
expect(await admin("/api/admin/products"), 401, "session unusable after logout");
ok("logout invalidates the session server-side");
console.log(`\nAll ${passed} admin checks passed.`);
