import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

async function collect(directory, extension) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await collect(target, extension));
    else if (entry.isFile() && target.endsWith(extension)) found.push(target);
  }
  return found;
}

const manifestPath = path.join(root, "manifest.json");
let manifest;
try {
  manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest.manifest_version !== 3) failures.push("manifest.json precisa usar Manifest V3.");
  for (const resource of [manifest.chrome_url_overrides?.newtab, ...Object.values(manifest.icons || {})]) {
    if (!resource) continue;
    await access(path.join(root, resource)).catch(() => failures.push(`Arquivo do manifesto ausente: ${resource}`));
  }
} catch (error) {
  failures.push(`Manifesto inválido: ${error.message}`);
}

for (const directory of ["src", "tests", "scripts"]) {
  for (const file of await collect(path.join(root, directory), ".js").catch(() => [])) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) failures.push(`${path.relative(root, file)}: ${result.stderr.trim()}`);
  }
}

const htmlFile = path.join(root, "src/newtab/newtab.html");
const html = await readFile(htmlFile, "utf8");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
if (new Set(ids).size !== ids.length) failures.push("O HTML contém IDs duplicados.");
for (const [, reference] of html.matchAll(/(?:src|href)="(\.{1,2}\/[^"#?]+)"/g)) {
  await access(path.resolve(path.dirname(htmlFile), reference)).catch(() => failures.push(`Recurso HTML ausente: ${reference}`));
}

if (failures.length) {
  console.error(failures.map(message => `✘ ${message}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("Manifesto, recursos HTML e sintaxe JavaScript válidos.");
}
