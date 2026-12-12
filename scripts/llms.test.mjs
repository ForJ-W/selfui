import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  PACKAGE_ORDER,
  SITE_ORIGIN,
  generateLlmsFiles,
  loadLabRegistries,
  syncGeneratedFiles,
  syncLlmsFiles,
} from "./llms.mjs";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));

const forbiddenPatterns = [
  { pattern: /\bCUN\b/, label: "CUN business name" },
  { pattern: /\bZuo\b/i, label: "Zuo business name" },
  { pattern: /\bHy2\b/i, label: "Hy2 business name" },
  { pattern: /\bWen\b/i, label: "Wen business name" },
  { pattern: /selfing:[^\s"'`]+/i, label: "application-specific storage key" },
];

test("llms.txt follows llmstxt.org format and indexes every generated file", async () => {
  const rootManifest = JSON.parse(
    await readFile(path.join(root, "package.json"), "utf8"),
  );
  const files = await generateLlmsFiles(root);
  const llmsTxt = files.get("apps/lab/public/llms.txt");
  assert.ok(llmsTxt, "llms.txt must be generated");

  const lines = llmsTxt.split("\n");
  assert.equal(lines[0], "# SelfUI");
  assert.match(lines[2], /^> /);
  assert.ok(
    lines[2].includes(`v${rootManifest.version}`),
    "llms.txt summary must include current workspace version",
  );
  assert.match(llmsTxt, /^## Guides$/m);
  assert.match(llmsTxt, /^## Packages & Capabilities$/m);
  assert.match(llmsTxt, /^## Applications & Native$/m);
  assert.match(llmsTxt, /^## Optional$/m);

  const linkRegex = new RegExp(
    `${SITE_ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/(llms-full\\.txt|llms/[a-z0-9-]+\\.md)`,
    "g",
  );
  const referencedPaths = new Set();
  for (const match of llmsTxt.matchAll(linkRegex)) {
    const relativeTarget = `apps/lab/public/${match[1]}`;
    assert.ok(
      files.has(relativeTarget),
      `llms.txt link points to missing generated file: ${relativeTarget}`,
    );
    referencedPaths.add(relativeTarget);
  }

  for (const key of files.keys()) {
    if (key === "apps/lab/public/llms.txt") continue;
    assert.ok(
      referencedPaths.has(key),
      `generated file is not referenced in llms.txt: ${key}`,
    );
  }
});

test("generated docs cover all 173 capabilities, 5 packages, and exports", async () => {
  const [files, registries] = await Promise.all([
    generateLlmsFiles(root),
    loadLabRegistries(root),
  ]);
  const fullDoc = files.get("apps/lab/public/llms-full.txt");
  const gettingStarted = files.get("apps/lab/public/llms/getting-started.md");
  assert.ok(fullDoc && gettingStarted);

  assert.equal(registries.componentDocs.length, 173);
  for (const doc of registries.componentDocs) {
    const categoryFile = files.get(
      `apps/lab/public/llms/packages-${doc.category}.md`,
    );
    assert.ok(categoryFile, `missing category file for ${doc.category}`);
    assert.ok(
      categoryFile.includes(`### ${doc.name} (\`${doc.id}\`)`),
      `${doc.id} missing from packages-${doc.category}.md`,
    );
    assert.ok(
      categoryFile.includes(doc.importStatement),
      `${doc.id} import missing from packages-${doc.category}.md`,
    );
    assert.ok(
      fullDoc.includes(doc.importStatement),
      `${doc.id} import missing from llms-full.txt`,
    );
  }

  for (const pkgName of PACKAGE_ORDER) {
    const manifest = JSON.parse(
      await readFile(path.join(root, "packages", pkgName, "package.json"), "utf8"),
    );
    assert.ok(gettingStarted.includes(`\`${manifest.name}\``));
    for (const exportEntry of Object.keys(manifest.exports ?? {})) {
      const specifier =
        exportEntry === "."
          ? manifest.name
          : `${manifest.name}/${exportEntry.replace(/^\.\//, "")}`;
      assert.ok(
        gettingStarted.includes(specifier),
        `missing export ${specifier} from getting-started.md`,
      );
    }
  }
});

test("generated llms files enforce LF line endings, neutrality, and no relative md links", async () => {
  const files = await generateLlmsFiles(root);
  for (const [relativePath, content] of files) {
    assert.equal(
      content.includes("\r"),
      false,
      `${relativePath} must use LF line endings only`,
    );
    assert.ok(
      content.endsWith("\n"),
      `${relativePath} must end with a trailing newline`,
    );
    assert.equal(
      /\]\(\.\.?\/[^)]+\.md(?:#[^)]*)?\)/.test(content),
      false,
      `${relativePath} must not contain unresolved relative markdown links`,
    );
    for (const rule of forbiddenPatterns) {
      assert.equal(
        rule.pattern.test(content),
        false,
        `${relativePath} matched forbidden ${rule.label}`,
      );
    }

    let activeFence = null;
    for (const line of content.split("\n")) {
      if (activeFence) {
        const closeMatch = line.match(/^(`{3,}|~{3,})\s*$/);
        if (
          closeMatch &&
          closeMatch[1][0] === activeFence.char &&
          closeMatch[1].length >= activeFence.length
        ) {
          activeFence = null;
        }
        continue;
      }
      const openMatch = line.match(/^(`{3,}|~{3,})/);
      if (openMatch) {
        activeFence = {
          char: openMatch[1][0],
          length: openMatch[1].length,
        };
        continue;
      }
      if (line.startsWith("| ")) {
        assert.match(
          line,
          /\|\s*$/,
          `${relativePath} has malformed markdown table row: ${line}`,
        );
      }
    }
    assert.equal(
      activeFence,
      null,
      `${relativePath} has unclosed code fence`,
    );
  }
});

test("checked-in llms files match generator output without drift", async () => {
  const result = await syncLlmsFiles(root, { check: true });
  assert.equal(result.ok, true, result.errors.join("\n"));
  assert.equal(result.count, 13);
});

test("syncGeneratedFiles detects missing, stale, and orphan files and repairs them", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "selfui-llms-sync-"));
  try {
    const sampleOutputs = new Map([
      ["apps/lab/public/llms.txt", "# SelfUI\n"],
      ["apps/lab/public/llms-full.txt", "# SelfUI Full\n"],
      ["apps/lab/public/llms/getting-started.md", "# Getting Started\n"],
    ]);

    let result = await syncGeneratedFiles(tempRoot, sampleOutputs, {
      check: true,
    });
    assert.equal(result.ok, false);
    assert.equal(result.errors.length, 3);

    await syncGeneratedFiles(tempRoot, sampleOutputs, { check: false });
    result = await syncGeneratedFiles(tempRoot, sampleOutputs, { check: true });
    assert.equal(result.ok, true);

    await writeFile(
      path.join(tempRoot, "apps/lab/public/llms/getting-started.md"),
      "# Outdated\n",
      "utf8",
    );
    await writeFile(
      path.join(tempRoot, "apps/lab/public/llms/orphan.md"),
      "# Orphan\n",
      "utf8",
    );

    result = await syncGeneratedFiles(tempRoot, sampleOutputs, { check: true });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((err) => err.includes("stale generated file")),
    );
    assert.ok(
      result.errors.some((err) => err.includes("unexpected generated file")),
    );

    await syncGeneratedFiles(tempRoot, sampleOutputs, { check: false });
    result = await syncGeneratedFiles(tempRoot, sampleOutputs, { check: true });
    assert.equal(result.ok, true);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});
