// Run from the project root. Tour HTML resolves scripts and images relative to its <base>.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const files = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
const assets = new Set(files("public"));
const used = new Set();
const hashes = new Map();
function check(path, source) {
  path = normalize(path.split(/[?#]/)[0]);
  assert.ok(assets.has(path), source + " references missing file " + path);
  if (used.has(path)) return;
  used.add(path);
  if (/\.(webp|png|svg|woff2)$/.test(path)) {
    const hash = createHash("sha256").update(readFileSync(path)).digest("hex");
    assert.ok(!hashes.has(hash), path + " duplicates " + hashes.get(hash));
    hashes.set(hash, path);
    return;
  }
  const code = readFileSync(path, "utf8");
  if (path.endsWith(".html")) {
    const base = code.match(/<base href="([^"]+)"/)?.[1] || ".";
    for (const [, ref] of code.matchAll(/<(?:script|link|img) [^>]*?(?:href|src)="([^"]+)"/g))
      check(join(dirname(path), base, ref), path);
  } else if (path.endsWith(".js")) {
    for (const [, image] of code.matchAll(/["']([^"']+\.webp)["']/g))
      check(join("public/assets", image), path);
  } else if (path.endsWith(".css")) {
    for (const [, ref] of code.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) check(join(dirname(path), ref), path);
  }
}

for (const source of [...files("app"), "static-site/index.html"]) {
  const code = readFileSync(source, "utf8");
  for (const [, asset] of code.matchAll(
    /["'](\/assets\/[^"'\s]+|\/(?:manifest\.webmanifest|favicon\.svg))["']/g,
  ))
    check("public" + asset, source);
}
// The font license must be distributed with the files.
check("public/assets/fonts/tajawal/OFL.txt", "Tajawal");
assert.deepEqual(
  [...assets].filter((file) => !used.has(file)),
  [],
  "Unreferenced public files",
);
console.log("Validated", used.size, "site assets, including illustrated tours and local fonts.");
