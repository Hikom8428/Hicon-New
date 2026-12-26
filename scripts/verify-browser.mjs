// Real-browser checks (uses the installed Edge or Chrome, no browser download):
// counters, console errors, broken images, quote form, admin UI, mobile layout.
// Usage: npm run verify:browser   (set SHOTS=dir to keep screenshots)
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const EMAIL = process.env.ADMIN_EMAIL ?? "admin@hicon.co.in";
const PASSWORD = process.env.ADMIN_PASSWORD ?? "Hicon@Admin2026";
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "msedge" });
const errors = [];
async function open(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 800 }, ...options });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on("console", (m) => {
    // Third-party map frame noise is not ours.
    if (m.type() === "error" && !/google|gstatic/.test(m.location().url)) errors.push(`${page.url()}: ${m.text()}`);
  });
  return page;
}
const shot = (page, name, fullPage = false) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage }) : null);

async function scrollThrough(page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 400) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(700);
}
const brokenImages = (page) => page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
const counters = (page) => page.$$eval("[data-countup]", (els) => els.map((e) => ({ target: Number(e.dataset.countup), shown: Number(e.textContent.replace(/[^\d]/g, "")) })));

// 1. Counters: server HTML, without JavaScript, on scroll, and when already in view.
const noJs = await open({ javaScriptEnabled: false });
await noJs.goto(BASE);
for (const c of await counters(noJs)) assert.equal(c.shown, c.target, "counter without JS");

const page = await open();
await page.goto(BASE, { waitUntil: "networkidle" });
const before = await counters(page);
assert.ok(before.length >= 4, "four counters");
for (const c of before) assert.equal(c.shown, c.target, "off-screen counter shows real value, not 0");
await shot(page, "home-hero");
const seen = [];
await page.locator("[data-countup]").first().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
for (let i = 0; i < 8; i++) {
  seen.push((await counters(page))[1].shown);
  await page.waitForTimeout(100);
}
assert.ok(seen.some((v) => v < before[1].target), `counter animates on scroll (saw ${seen})`);
await page.waitForTimeout(2000);
for (const c of await counters(page)) assert.equal(c.shown, c.target, "counter finishes on target");
await shot(page, "home-stats");
const tall = await open({ viewport: { width: 1440, height: 2000 } });
await tall.goto(BASE);
await tall.waitForTimeout(3000);
for (const c of await counters(tall)) assert.equal(c.shown, c.target, "counter visible on first paint");
console.log(`  ok  counters: no-JS, off-screen, on-scroll (${seen.join(" ")}), in view at load`);

// 2. Public pages: no broken images, no console or hydration errors.
await scrollThrough(page);
assert.deepEqual(await brokenImages(page), []);
await shot(page, "home-full", true);
await page.getByRole("tab", { name: "Docking Solutions" }).click();
await page.getByRole("heading", { name: "Dock Levellers" }).first().waitFor();
for (const path of ["/products", "/products/puf-panels", "/industries/cold-chain-food", "/projects", "/downloads", "/blog/choosing-puf-panel-thickness", "/about", "/contact"]) {
  await page.goto(BASE + path, { waitUntil: "load" });
  await scrollThrough(page);
  assert.deepEqual(await brokenImages(page), [], `broken images on ${path}`);
  await shot(page, path.replace(/\W+/g, "-").slice(1));
}
await page.goto(`${BASE}/`);
await page.getByRole("button", { name: "Products menu" }).click();
await page.waitForTimeout(600); // the menu must still be open after its animation
assert.ok(await page.getByRole("link", { name: "Rockwool Panels" }).first().isVisible(), "mega menu stays open after a mouse click");
await shot(page, "mega-menu");
console.log("  ok  public pages: images load, catalogue tabs, mega menu");

// 3. Quote form, prefilled from a product page.
await page.goto(`${BASE}/products/hinged-door-freezer`);
await page.getByRole("link", { name: "Get Quote for This Product" }).click();
await page.waitForURL(/\/quote\?product=hinged-door-freezer/);
await page.waitForLoadState("networkidle");
assert.equal(await page.locator("#q-product option:checked").textContent(), "Freezer Hinged Door");
assert.equal(await page.locator("#q-category").inputValue(), "Cold Room Doors");
await page.getByRole("button", { name: "Get My Quotation" }).click();
await page.getByText("Please enter your name").waitFor();
const buyer = `Browser Test ${Date.now().toString(36)}`;
await page.fill("#q-name", buyer);
await page.fill("#q-phone", "+91 90000 00000");
await page.fill("#q-city", "Noida");
await page.fill("#q-widthMm", "1000");
await page.fill("#q-heightMm", "2100");
await page.getByRole("button", { name: "Get My Quotation" }).click();
const wa = page.getByRole("link", { name: "Continue on WhatsApp" });
await wa.waitFor();
assert.match(await wa.getAttribute("href"), /wa\.me\/917669954777\?text=.*Freezer%20Hinged%20Door/);
console.log("  ok  quote form: prefill, validation, submit, WhatsApp deep link");

// 4. Admin UI.
const admin = await open();
await admin.goto(`${BASE}/admin/leads`);
await admin.waitForURL(/\/admin\/login\?next=/);
await admin.waitForLoadState("networkidle");
await admin.fill("#email", EMAIL);
await admin.fill("#password", PASSWORD);
await admin.getByRole("button", { name: "Sign in" }).click();
await admin.waitForURL(`${BASE}/admin/leads`);
const row = admin.locator("tr", { hasText: buyer });
await row.waitFor();
await row.getByRole("combobox", { name: "Status" }).selectOption("CONTACTED");
await admin.waitForLoadState("networkidle");
await shot(admin, "admin-leads");
admin.on("dialog", (d) => d.accept());
await row.getByRole("button", { name: "Delete" }).click();
await row.waitFor({ state: "detached" });

await admin.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
await shot(admin, "admin-dashboard");
await admin.goto(`${BASE}/admin/products/new`, { waitUntil: "networkidle" });
const productName = `UI Test ${Date.now().toString(36)}`;
await admin.fill("#f-name", productName);
await admin.selectOption("#f-categoryId", { label: "Insulated Panels" });
await admin.fill("#f-summary", "Created through the admin form.");
await admin.fill("#f-description", "## Test");
await admin.getByRole("button", { name: "Add specification" }).click();
await admin.getByRole("textbox", { name: "Specification name" }).fill("Colour");
await admin.getByRole("textbox", { name: "Specification value" }).fill("White");
await admin.getByRole("button", { name: "Add image" }).click();
await admin.locator('input[type="file"]').first().setInputFiles("public/images/products/puf-panels.jpg");
await admin.waitForFunction(() => [...document.querySelectorAll("input.input")].some((i) => i.value.startsWith("/uploads/")));
await shot(admin, "admin-product-form", true);
await admin.getByRole("button", { name: "Save", exact: true }).click();
await admin.waitForURL(`${BASE}/admin/products`);
const productRow = admin.locator("tr", { hasText: productName });
await productRow.waitFor();
await shot(admin, "admin-products");
await productRow.getByRole("switch", { name: `featured: ${productName}` }).click();
await productRow.getByRole("switch", { name: `featured: ${productName}`, checked: true }).waitFor();
await productRow.getByRole("button", { name: `Delete ${productName}` }).click();
await productRow.waitFor({ state: "detached" });
await admin.goto(`${BASE}/admin/settings`, { waitUntil: "networkidle" });
await admin.getByRole("button", { name: "Save settings" }).click();
await admin.getByText("Saved. The website is updated.").waitFor();
console.log("  ok  admin UI: login redirect, lead status/delete, product create with upload, toggle, delete, settings save");

// 5. Mobile.
const phone = await open({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
const small = [];
for (const path of [
  "/", "/products/puf-panels", "/quote", "/blog/choosing-puf-panel-thickness",
  "/products", "/insulated-panels-in-mumbai", "/blog/category/cold-chain", "/compare/pu-vs-pir-panels", "/compare/puf-vs-rockwool-panels",
  "/compare/sliding-vs-hinged-cold-room-doors", "/compare/manual-vs-automatic-sliding-doors",
]) {
  const response = await phone.goto(BASE + path, { waitUntil: "networkidle" });
  assert.equal(response.status(), 200, `status of ${path}`);
  await scrollThrough(phone);
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `horizontal overflow ${overflow}px on ${path}`);
  if (path.startsWith("/compare/")) {
    const hidden = await phone.$eval("main table", (t) => t.parentElement.scrollWidth - t.parentElement.clientWidth);
    assert.ok(hidden <= 1, `${hidden}px of the comparison table is hidden on ${path}`);
  }
  if (path === "/products/puf-panels") await phone.getByRole("heading", { name: "Frequently asked questions" }).waitFor();
  // Tap height of the chips and buttons in the page body. Reported, not failed.
  const short = await phone.$$eval("main nav[aria-label] li a, main a.btn, main a.btn-accent, main a.btn-outline, main a.rounded-full", (els) =>
    els.map((e) => ({ text: e.textContent.trim(), height: Math.round(e.getBoundingClientRect().height) })).filter((e) => e.height > 0 && e.height < 40));
  for (const s of short) small.push(`${path}: "${s.text}" ${s.height}px`);
  await shot(phone, `mobile${path.replace(/\W+/g, "-").replace(/-$/, "")}`, true);
}
if (small.length) console.log(`  note  tap targets under 40px:\n        ${small.join("\n        ")}`);
await phone.goto(BASE);
await phone.waitForLoadState("networkidle");
await shot(phone, "mobile-home-top");
await phone.getByRole("button", { name: "Toggle menu" }).click();
await shot(phone, "mobile-menu");
console.log("  ok  mobile: no horizontal overflow, menu opens");

await browser.close();
assert.deepEqual(errors, [], "browser console errors");
console.log("\nAll browser checks passed with no console errors.");
