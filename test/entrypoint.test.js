/* Keep the static HTML entry point and browser-module imports deployable. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const entry = html.match(/<script\s+type="module"\s+src="([^"]+)"\s*><\/script>/i);

assert(entry, "index.html should load the tracker as an ES module");
const appPath = path.join(root, entry[1]);
assert.ok(fs.existsSync(appPath), `missing browser entry module: ${entry[1]}`);

const app = fs.readFileSync(appPath, "utf8");
for (const [, specifier] of app.matchAll(/\bfrom\s+["']([^"']+)["']/g)) {
  assert.ok(specifier.startsWith("./"), `expected a local module import: ${specifier}`);
  assert.ok(fs.existsSync(path.resolve(path.dirname(appPath), specifier)), `missing module import: ${specifier}`);
}

for (const page of ["czn.html", "zzz.html"]) {
  const source = fs.readFileSync(path.join(root, page), "utf8");
  assert.match(source, /<link\s+rel="stylesheet"\s+href="css\/history\.css"\s*>/i, `${page} should use the shared history stylesheet`);
}
assert.ok(fs.existsSync(path.join(root, "css", "history.css")), "missing shared history stylesheet");

console.log("OK   static entry points, local modules, and shared history stylesheet resolve");
