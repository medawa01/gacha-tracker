/* Dedicated-page navigation labels and icons. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const links = [
  ["index.html", "czn.html", "Chaos Zero Nightmare", "assets/czn-icon.png"],
  ["index.html", "zzz.html", "Zenless Zone Zero", "assets/zzz-icon.png"],
  ["czn.html", "zzz.html", "Zenless Zone Zero", "assets/zzz-icon.png"],
  ["zzz.html", "czn.html", "Chaos Zero Nightmare", "assets/czn-icon.png"],
];

for (const [page, href, label, icon] of links) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const match = html.match(new RegExp(`<a\\b(?=[^>]*\\bhref="${href}")[^>]*>[\\s\\S]*?<\\/a>`, "i"));
  assert(match, `${page} should link to ${href}`);
  assert.match(match[0], /class="[^"]*\bgame-nav\b/, `${page} ${href} should use the labeled game-nav style`);
  assert.match(match[0], new RegExp(`<img\\b(?=[^>]*\\bsrc="${icon}")(?=[^>]*\\balt="")`, "i"), `${page} ${href} should use its decorative official icon`);
  const visibleText = match[0].replace(/<[^>]*>/g, "").trim();
  assert.strictEqual(visibleText, label, `${page} ${href} should show the ${label} label`);
  assert.ok(fs.existsSync(path.join(root, icon)), `missing icon asset: ${icon}`);
}

console.log("OK   dedicated-page navigation shows game icons and full names");
