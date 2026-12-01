import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const glossaryHtml = readFileSync(resolve(root, "glossary.html"), "utf8");
const { glossaryCategories, glossaryTerms, siteIndex } = await import(
  "../src/data/glossary.js"
);

function collectModules(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const modulePath = resolve(directory, entry.name);
    return entry.isDirectory()
      ? collectModules(modulePath)
      : /\.m?js$/.test(entry.name)
        ? [modulePath]
        : [];
  });
}

test("page metadata, local asset paths, and chapter anchors are valid", () => {
  assert.match(html, /<html lang="zh-Hant">/);
  assert.match(html, /<meta\s+name="description"/);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(target), `Missing in-page target #${target}`);
  }
  for (const [, asset] of html.matchAll(/(?:href|src)="(?!#|https?:|mailto:)([^"]+)"/g)) {
    assert.ok(existsSync(resolve(root, asset.split("?")[0])), `Missing local asset ${asset}`);
  }
});

test("glossary page metadata, navigation, and local assets are valid", () => {
  assert.match(glossaryHtml, /<html lang="zh-Hant">/);
  assert.match(glossaryHtml, /<meta\s+name="description"/);
  assert.match(glossaryHtml, /<h1\s+id="glossary-title">專業名詞表<\/h1>/);
  const glossaryIds = new Set(
    [...glossaryHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]),
  );
  for (const [, target] of glossaryHtml.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(glossaryIds.has(target), `Missing glossary target #${target}`);
  }
  const chapterIds = new Set(
    [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]),
  );
  for (const [, target] of glossaryHtml.matchAll(/href="index\.html#([^\"]+)"/g)) {
    assert.ok(chapterIds.has(target), `Missing main-page chapter #${target}`);
  }
  for (const [, asset] of glossaryHtml.matchAll(
    /(?:href|src)="(?!#|https?:|mailto:)([^\"]+)"/g,
  )) {
    assert.ok(
      existsSync(resolve(root, asset.split("?")[0].split("#")[0])),
      `Missing local glossary asset ${asset}`,
    );
  }
  assert.match(glossaryHtml, /src\/js\/glossary-page\.js/);
  assert.match(glossaryHtml, /src\/css\/glossary\.css/);
});

test("glossary terms are normalized and every cross-reference resolves", () => {
  const ids = new Set();
  const chapterIds = new Set(
    [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]),
  );
  assert.ok(glossaryTerms.length >= 60, "The glossary should cover the site’s core terms");
  assert.ok(glossaryCategories.length >= 5);

  for (const term of glossaryTerms) {
    assert.ok(!ids.has(term.id), `Duplicate glossary term ID: ${term.id}`);
    ids.add(term.id);
    assert.ok(term.term && term.english && term.definition && term.context);
    assert.ok(glossaryCategories.includes(term.category), `${term.id} has an unknown category`);
    assert.ok(Array.isArray(term.aliases));
    const target = term.href.match(/^index\.html#(.+)$/)?.[1];
    assert.ok(target && chapterIds.has(target), `${term.id} points to a missing main-page chapter`);
  }

  const mainSectionIds = [...html.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(
    siteIndex.map((page) => page.sectionId),
    mainSectionIds,
    "The page index should include all main learning sections in order",
  );
});

test("glossary page module guards every required DOM element", () => {
  const modulePath = resolve(root, "src/js/pages/glossary.js");
  const source = readFileSync(modulePath, "utf8");
  const contract = source.match(
    /hasRequiredElements\(document,\s*"專業名詞表",\s*\[([\s\S]*?)\]\)/,
  );
  assert.ok(contract, "The glossary module must guard required DOM elements");
  const ids = new Set(
    [...glossaryHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]),
  );
  for (const [, id] of contract[1].matchAll(/"([^"]+)"/g)) {
    assert.ok(ids.has(id), `Glossary module requires missing page element #${id}`);
  }
});

test("stylesheets load in the intentional cascade order", () => {
  const loadedStyles = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)]
    .map((match) => match[1]);
  assert.deepEqual(loadedStyles, [
    "src/css/tokens-shell.css",
    "src/css/devices-topologies.css",
    "src/css/vlan-routing.css",
    "src/css/learning-checks.css",
    "src/css/protocol-labs.css",
    "src/css/performance.css",
    "src/css/responsive.css",
    "src/css/field-console.css",
    "src/css/device-workbench.css",
    "src/css/packet-flow.css",
    "src/css/frame-relay.css",
    "src/css/theme-colors.css",
    "src/css/responsive-tablet.css",
    "src/css/responsive-mobile.css",
    "src/css/diagram-theme.css",
  ]);
});

test("glossary keeps shared stylesheet order and appends its own overrides last", () => {
  const loadedStyles = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)]
    .map((match) => match[1]);
  const glossaryStyles = [
    ...glossaryHtml.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g),
  ].map((match) => match[1]);
  assert.deepEqual(glossaryStyles.slice(0, loadedStyles.length), loadedStyles);
  assert.equal(glossaryStyles.at(-1), "src/css/glossary.css");
});

test("the browser loads a single ES module entry point", () => {
  assert.match(html, /<script\s+type="module"\s+src="src\/js\/main\.js"><\/script>/);
  assert.doesNotMatch(html, /(?:data|app)\.js/);
});

test("all relative JavaScript imports resolve to project files", () => {
  const modules = collectModules(resolve(root, "src"));
  for (const modulePath of modules) {
    const source = readFileSync(modulePath, "utf8");
    for (const [, specifier] of source.matchAll(/\bfrom\s+["'](\.[^"']+)["']/g)) {
      assert.ok(existsSync(resolve(dirname(modulePath), specifier)), `${modulePath} imports missing ${specifier}`);
    }
  }
});

test("feature DOM contracts match elements present in the page", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const featureModules = collectModules(resolve(root, "src/js/features"));
  for (const modulePath of featureModules) {
    const source = readFileSync(modulePath, "utf8");
    if (!/export function init\w+\(\)/.test(source)) continue;
    const contract = source.match(/hasRequiredElements\(document,\s*"[^"]+",\s*\[([\s\S]*?)\]\)/);
    assert.ok(contract, `${modulePath} must guard its required DOM elements`);
    for (const [, id] of contract[1].matchAll(/"([^"]+)"/g)) {
      assert.ok(ids.has(id), `${modulePath} requires missing page element #${id}`);
    }
  }
});
