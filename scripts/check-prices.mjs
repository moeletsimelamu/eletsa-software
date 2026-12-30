// =====================================================================
// check-prices.mjs: a safety check for the Eletsa Software website.
//
// Run it from the project folder with:
//     node scripts/check-prices.mjs
//
// What it checks, in the three pages index.html, privacy.html and 404.html:
//   1. PRICES. Every rand amount on the site (such as R3,500) must also
//      be in reference/rate-card.md. If the site shows an amount that is
//      not on the rate card, the check FAILS. If a rate card amount is
//      missing from the site, it only WARNS.
//   2. BANNED WORDS. The check FAILS if a page contains any of these
//      (ignoring capitals): 2,250 / VAT / testimonial / guarantee /
//      years of experience / trusted by / award. Plurals such as
//      "testimonials" and "awards" count too.
//   3. LINKS. The check FAILS on any http:// or https:// address other
//      than the Instagram profile link and the studio's own domain
//      (eletsasoftware.co.za, used in the share-preview tags). The site
//      must never load or link to anything else on the internet without
//      you deciding so.
//   4. SCRIPT LINKS. The scripts in js/ may only contain the Web3Forms
//      address (where the enquiry form is sent) and the WhatsApp
//      address (wa.me). Any other web address FAILS.
//
// It reads everything in each page, including HTML comments, so a
// forbidden word cannot hide in a comment either.
//
// The result: "PASSED" (exit code 0) or "FAILED" (exit code 1).
// =====================================================================

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The project folder is one level up from this scripts folder, so the
// check works no matter which folder you run it from.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const RATE_CARD = "reference/rate-card.md";
const PAGES = ["index.html", "privacy.html", "404.html"];
const SCRIPTS = ["js/site.js", "js/contact.js", "js/motion.js", "js/work.js", "js/work-gallery.js"];

// Words and numbers that must never appear on the site.
const BANNED = [
  { label: "2,250", pattern: /(?<![\d,])2,250(?![\d,]*\d)/gi },
  { label: "VAT", pattern: /\bVAT\b/gi },
  { label: "testimonial", pattern: /\btestimonials?\b/gi },
  { label: "guarantee", pattern: /\bguarantee[sd]?\b/gi },
  { label: "years of experience", pattern: /\byears\s+of\s+experience\b/gi },
  { label: "trusted by", pattern: /\btrusted\s+by\b/gi },
  { label: "award", pattern: /\bawards?\b/gi },
];

// The only web addresses allowed on the site.
// The Instagram profile link is allowed for any handle, so the check
// keeps working after you change the handle with swap-contact.mjs.
// The studio's own domain is allowed too: the share-preview tags and the
// canonical links in the page heads use it.
const ALLOWED_LINK_PATTERNS = [
  /^https:\/\/www\.instagram\.com\/[A-Za-z0-9._]+\/?$/,
  /^https:\/\/eletsasoftware\.co\.za\/[A-Za-z0-9._\/-]*$/,
];
// Any other single address you decide to allow on the pages, written
// out in full, for example "https://example.co.za/page".
const ALLOWED_LINKS = [
  // Not a link anyone visits: the structured data block in index.html
  // names schema.org as the vocabulary it uses. Nothing is loaded from it.
  "https://schema.org",
];

// The only web addresses allowed in the scripts in js/.
const ALLOWED_SCRIPT_LINKS = [
  "https://api.web3forms.com/submit", // where the enquiry form is sent
  "https://wa.me/",                   // the WhatsApp button
  "https://example.co.za/",           // the example in js/work.js
  // Add the live address of a finished project here when you add it to
  // the list in js/work.js.
];

// A rand amount: the letter R straight after a space or symbol, then a
// number such as 350, 3,500 or 25,000.
const RAND = /(?<![A-Za-z0-9])R\d(?:[\d,]*\d)?/g;

// Any web address starting with http:// or https://
const LINK = /https?:\/\/[^\s"'<>)]+/gi;

function read(file) {
  return readFileSync(join(root, file), "utf8");
}

// Turns an HTML position into a line number, so the messages can say
// where to look.
function lineOf(text, index) {
  return text.slice(0, index).split("\n").length;
}

const failures = [];
const warnings = [];

// 1. Amounts on the rate card
const rateCard = read(RATE_CARD);
const rateCardAmounts = new Set(rateCard.match(RAND) || []);

if (rateCardAmounts.size === 0) {
  failures.push(`No rand amounts were found in ${RATE_CARD}. Is the file there?`);
}

const amountsOnSite = new Set();
const instagramLinks = new Set();

for (const page of PAGES) {
  const html = read(page);

  // 1. Prices
  for (const match of html.matchAll(RAND)) {
    amountsOnSite.add(match[0]);
    if (!rateCardAmounts.has(match[0])) {
      failures.push(`${page} line ${lineOf(html, match.index)}: ${match[0]} is not on the rate card.`);
    }
  }

  // 2. Banned words
  for (const { label, pattern } of BANNED) {
    for (const match of html.matchAll(pattern)) {
      failures.push(`${page} line ${lineOf(html, match.index)}: contains "${match[0]}" (banned: ${label}).`);
    }
  }

  // 3. Links
  for (const match of html.matchAll(LINK)) {
    const url = match[0];
    const allowed =
      ALLOWED_LINKS.includes(url) ||
      ALLOWED_LINK_PATTERNS.some((pattern) => pattern.test(url));
    if (!allowed) {
      failures.push(`${page} line ${lineOf(html, match.index)}: link to ${url} is not allowed.`);
    }
    if (url.includes("instagram.com")) {
      instagramLinks.add(url);
    }
  }
}

// 4. Links in the scripts
for (const script of SCRIPTS) {
  const code = read(script);
  for (const match of code.matchAll(LINK)) {
    if (!ALLOWED_SCRIPT_LINKS.includes(match[0])) {
      failures.push(`${script} line ${lineOf(code, match.index)}: link to ${match[0]} is not allowed.`);
    }
  }
}

// Rate card amounts that the site does not show
for (const amount of rateCardAmounts) {
  if (!amountsOnSite.has(amount)) {
    warnings.push(`${amount} is on the rate card but not on the site.`);
  }
}

// All Instagram links should point to the same profile
if (instagramLinks.size > 1) {
  warnings.push(`The pages link to more than one Instagram address: ${[...instagramLinks].join(", ")}`);
}

// Report
console.log("Eletsa website check");
console.log(`Rate card amounts: ${[...rateCardAmounts].join(", ")}`);
console.log(`Pages checked: ${PAGES.join(", ")}`);
console.log(`Scripts checked for links: ${SCRIPTS.join(", ")}`);
console.log("");

for (const warning of warnings) {
  console.log(`WARNING  ${warning}`);
}
for (const failure of failures) {
  console.log(`FAIL     ${failure}`);
}

if (failures.length > 0) {
  console.log("");
  console.log(`FAILED: ${failures.length} problem(s) to fix, ${warnings.length} warning(s).`);
  process.exit(1);
}

console.log(`PASSED: no problems found, ${warnings.length} warning(s).`);
