// =====================================================================
// swap-contact.mjs: change a contact detail on every page at once.
//
// Usage, from the project folder:
//     node scripts/swap-contact.mjs OLD NEW
//
// It replaces every OLD with NEW in index.html, privacy.html and
// 404.html, then prints how many replacements it made.
//
// Examples:
//   Change the email address:
//     node scripts/swap-contact.mjs eletsasoftware@gmail.com hello@yourdomain.co.za
//
//   Change the Instagram handle (two commands, one for the link and one
//   for the handle people read):
//     node scripts/swap-contact.mjs instagram.com/eletsasoftware/ instagram.com/newhandle/
//     node scripts/swap-contact.mjs @eletsasoftware @newhandle
//
// Be exact. "eletsasoftware" on its own would also change part of the
// email address, which is why the examples include the @ or the
// instagram.com part.
//
// Afterwards, run the check:  node scripts/check-prices.mjs
// =====================================================================

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = ["index.html", "privacy.html", "404.html"];

const [oldText, newText] = process.argv.slice(2);

if (!oldText || newText === undefined || process.argv.length !== 4) {
  console.log("Usage: node scripts/swap-contact.mjs OLD NEW");
  console.log("Example: node scripts/swap-contact.mjs eletsasoftware@gmail.com hello@yourdomain.co.za");
  process.exit(1);
}

if (oldText === newText) {
  console.log("OLD and NEW are the same, so there is nothing to change.");
  process.exit(1);
}

let total = 0;

for (const page of PAGES) {
  const path = join(root, page);
  const html = readFileSync(path, "utf8");

  // Count the matches by splitting the text wherever OLD appears.
  const parts = html.split(oldText);
  const count = parts.length - 1;

  if (count > 0) {
    writeFileSync(path, parts.join(newText), "utf8");
  }

  console.log(`${page}: ${count} replacement(s)`);
  total += count;
}

console.log("");
console.log(`Done: ${total} replacement(s) in total, "${oldText}" -> "${newText}".`);

if (total === 0) {
  console.log("Nothing matched. Check the spelling of OLD, including capitals.");
} else {
  console.log("Next: run  node scripts/check-prices.mjs  and look at the pages in your browser.");
}
