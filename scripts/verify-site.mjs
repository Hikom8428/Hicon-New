// Crawls a running site: every internal page, image, file and #anchor must resolve,
// and every public page must carry title, description, canonical, OpenGraph and Twitter tags.
// Usage: npm run verify   (BASE_URL defaults to http://localhost:3000)
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const problems = [];
const pages = new Map();
const assets = new Map();
const anchors = [];
const queue = ["/"];
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const sitemapPaths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(decode(m[1])).pathname);
if (!sitemapPaths.length) problems.push("sitemap.xml is empty");
queue.push(...sitemapPaths);

const robots = await (await fetch(`${BASE}/robots.txt`)).text();
if (!/Sitemap:/i.test(robots) || !/Disallow: \/admin/i.test(robots)) problems.push("robots.txt lacks Sitemap or /admin disallow");

function addAsset(url, from) {
  const value = decode(url);
  if (value.startsWith("/") && !value.startsWith("//") && !assets.has(value)) assets.set(value, from);
}

while (queue.length) {
  const path = queue.shift();
  if (pages.has(path)) continue;
  const res = await fetch(BASE + path);
  const html = await res.text();
  pages.set(path, html);
  if (res.status !== 200) {
    problems.push(`${res.status} page ${path}`);
    continue;
  }
  for (const [tag] of html.matchAll(/<(?:a|img|source|video|iframe)\b[^>]*>/g)) {
    const attr = (name) => new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag)?.[1];
    if (tag.startsWith("<img")) {
      const src = attr("src");
      if (!src) problems.push(`<img> without src on ${path}`);
      else addAsset(src, path);
      for (const part of (attr("srcset") ?? attr("srcSet") ?? "").split(",")) if (part.trim()) addAsset(part.trim().split(" ")[0], path);
      if (attr("alt") === undefined) problems.push(`<img> without alt on ${path}: ${src}`);
      continue;
    }
    if (tag.startsWith("<video") && attr("src")) addAsset(attr("src"), path);
    const href = attr("href");
    if (!href) continue;
    const link = decode(href);
    if (link === "#") problems.push(`empty link on ${path}`);
    if (!link.startsWith("/") && !link.startsWith("#")) continue;
    const url = new URL(link, BASE + path);
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) addAsset(url.pathname, path);
    else {
      queue.push(url.pathname + url.search);
      if (url.hash) anchors.push({ target: url.pathname + url.search, id: url.hash.slice(1), from: path });
    }
  }
  for (const needed of [/<title>[^<]+<\/title>/, /name="description"/, /rel="canonical"/, /property="og:title"/, /property="og:image"/, /name="twitter:card"/]) {
    if (!needed.test(html)) problems.push(`missing ${needed.source} on ${path}`);
  }
}

for (const { target, id, from } of anchors) {
  if (id !== "main" && !pages.get(target)?.includes(`id="${id}"`)) problems.push(`missing anchor ${target}#${id} (linked from ${from})`);
}

for (const [url, from] of assets) {
  const res = await fetch(BASE + url);
  const size = (await res.arrayBuffer()).byteLength;
  if (res.status !== 200 || size === 0) problems.push(`${res.status} asset ${url} (from ${from})`);
}

// Social images are absolute URLs on the configured origin.
const social = new Set();
for (const html of pages.values()) for (const m of html.matchAll(/property="og:image" content="([^"]+)"/g)) social.add(new URL(decode(m[1])).pathname);
for (const path of social) {
  const res = await fetch(BASE + path);
  if (res.status !== 200) problems.push(`${res.status} og:image ${path}`);
}

console.log(`Checked ${pages.size} pages, ${assets.size} images/files, ${anchors.length} anchors, ${social.size} social images, ${sitemapPaths.length} sitemap URLs.`);
if (problems.length) {
  console.error(`${problems.length} problem(s):\n${[...new Set(problems)].slice(0, 60).join("\n")}`);
  process.exit(1);
}
console.log("No broken links or images.");
