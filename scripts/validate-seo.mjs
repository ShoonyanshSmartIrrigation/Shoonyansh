import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const warnings = [];
const htmlFiles = [];

function decodeEntities(str) {
  return str.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      htmlFiles.push(full);
    }
  }
}

walk(root);

const canonicalUrls = new Set();

for (const file of htmlFiles) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");
  const is404 = rel === "404.html";
  const isNoIndex = is404 || /<meta\s+name="robots"\s+content="[^"]*\bnoindex\b/i.test(html);
  const isLegal = rel.startsWith("privacy-policy/") || rel.startsWith("terms-and-conditions/");

  // 1. Check exactly one <h1>
  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`${rel}: expected exactly 1 <h1>, found ${h1Matches.length}`);
  }

  // 2. Heading hierarchy check (no skipped levels like h1 -> h3)
  const headingLevels = [...html.matchAll(/<h([1-6])[\s>]/gi)].map((m) => Number(m[1]));
  for (let i = 1; i < headingLevels.length; i++) {
    if (headingLevels[i] - headingLevels[i - 1] > 1) {
      warnings.push(`${rel}: heading jump h${headingLevels[i - 1]} -> h${headingLevels[i]}`);
    }
  }

  // 3. Title check
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) {
    errors.push(`${rel}: missing <title>`);
  } else {
    const tLen = decodeEntities(titleMatch[1]).length;
    if (tLen > 70) {
      warnings.push(`${rel}: <title> is ${tLen} chars (>70)`);
    }
  }

  // 4. Meta description, canonical, OG tags (for indexable pages)
  if (!isNoIndex) {
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    if (!descMatch) {
      errors.push(`${rel}: missing meta description`);
    } else {
      const dLen = decodeEntities(descMatch[1]).length;
      if (dLen < 70 || dLen > 165) {
        warnings.push(`${rel}: meta description length ${dLen} outside ideal 70-165 chars`);
      }
    }

    const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    if (!canonMatch) {
      errors.push(`${rel}: missing canonical link`);
    } else {
      canonicalUrls.add(canonMatch[1]);
    }

    if (!isLegal) {
      for (const ogProp of ["og:title", "og:description", "og:url", "og:image"]) {
        if (!new RegExp(`<meta\\s+property="${ogProp}"\\s+content="[^"]+"`, "i").test(html)) {
          errors.push(`${rel}: missing ${ogProp}`);
        }
      }
    }
  }

  // 5. Validate JSON-LD blocks
  const ldRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let ldMatch;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    try {
      JSON.parse(ldMatch[1]);
    } catch (err) {
      errors.push(`${rel}: invalid JSON-LD (${err.message})`);
    }
  }

  // 6. Check all <img> have width, height, alt
  const imgRegex = /<img\s+([^>]+)>/gi;
  let imgMatch;
  while ((imgMatch = imgRegex.exec(html)) !== null) {
    const attrs = imgMatch[1];
    if (!/\bwidth="/i.test(attrs)) errors.push(`${rel}: <img> missing width attribute`);
    if (!/\bheight="/i.test(attrs)) errors.push(`${rel}: <img> missing height attribute`);
    if (!/\balt="[^"]+"/i.test(attrs)) errors.push(`${rel}: <img> missing non-empty alt attribute`);
  }

  // 7. Verify relative href/src targets exist on disk
  const refRegex = /\b(?:href|src)="([^"]+)"/gi;
  let refMatch;
  while ((refMatch = refRegex.exec(html)) !== null) {
    const target = refMatch[1];
    if (
      target.startsWith("http://") ||
      target.startsWith("https://") ||
      target.startsWith("mailto:") ||
      target.startsWith("tel:") ||
      target.startsWith("#")
    ) {
      continue;
    }
    const cleanTarget = target.split("#")[0].split("?")[0];
    if (!cleanTarget) continue;
    const resolved = path.resolve(path.dirname(file), cleanTarget);
    if (!fs.existsSync(resolved)) {
      errors.push(`${rel}: broken local reference "${target}" -> ${path.relative(root, resolved)}`);
    }
  }
}

// 8. Check sitemap.xml matches all canonical URLs
const sitemapPath = path.join(root, "sitemap.xml");
if (!fs.existsSync(sitemapPath)) {
  errors.push("Missing sitemap.xml");
} else {
  const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
  const locMatches = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const locSet = new Set(locMatches);
  for (const url of canonicalUrls) {
    if (!locSet.has(url)) {
      errors.push(`sitemap.xml missing canonical URL: ${url}`);
    }
  }
  for (const loc of locSet) {
    if (!canonicalUrls.has(loc)) {
      errors.push(`sitemap.xml lists URL with no matching canonical page: ${loc}`);
    }
  }
}

if (!fs.existsSync(path.join(root, "robots.txt"))) errors.push("Missing robots.txt");
if (!fs.existsSync(path.join(root, "site.webmanifest"))) errors.push("Missing site.webmanifest");

console.log(`Checked ${htmlFiles.length} HTML files and ${canonicalUrls.size} canonical URLs.`);
if (warnings.length) {
  console.log("\nWarnings:");
  for (const w of warnings) console.log(`  - ${w}`);
}
if (errors.length) {
  console.error("\nErrors:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("All SEO, structured data, heading, image dimension, and link integrity checks passed.");
