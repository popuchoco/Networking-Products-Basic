import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoots = ["src", "scripts", "tests", "e2e"];
const scripts = [];

function collectJavaScript(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) collectJavaScript(fullPath);
    else if (/\.(?:js|mjs)$/.test(entry.name)) scripts.push(fullPath);
  }
}

for (const directory of sourceRoots) collectJavaScript(join(root, directory));
scripts.push(join(root, "playwright.config.js"));

for (const script of scripts) {
  const result = spawnSync(process.execPath, ["--check", script], {
    cwd: root,
    stdio: "inherit",
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log(`Syntax check passed for ${scripts.length} JavaScript modules.`);
