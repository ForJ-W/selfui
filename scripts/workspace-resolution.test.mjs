import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync, realpathSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { workspaceResolutionErrors } from "./workspace-resolution.mjs";

function fixture(t) {
  const tempRoot = realpathSync(os.tmpdir());
  const root = realpathSync(mkdtempSync(path.join(tempRoot, "selfui-workspace-resolution-")));
  t.after(() => {
    assert.equal(path.dirname(root), tempRoot);
    assert.match(path.basename(root), /^selfui-workspace-resolution-/);
    rmSync(root, { recursive: true, force: true });
  });
  function file(name, value) {
    const target = path.join(root, name);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, typeof value === "string" ? value : JSON.stringify(value));
  }
  file("packages/core/package.json", { name: "@selfui/core", version: "1.1.1", main: "index.js" });
  file("packages/core/index.js", "module.exports = {};\n");
  file("apps/lab/package.json", { name: "@selfui/lab", dependencies: { "@selfui/core": "1.1.1" } });
  mkdirSync(path.join(root, "node_modules/@selfui"), { recursive: true });
  symlinkSync(path.join(root, "packages/core"), path.join(root, "node_modules/@selfui/core"), "junction");
  return { root, file };
}

test("accepts the workspace package selected from the lab", (t) => {
  const { root } = fixture(t);
  assert.deepEqual(workspaceResolutionErrors(root), []);
});

test("rejects a nested installed copy even when its version matches", (t) => {
  const { root, file } = fixture(t);
  file("apps/lab/node_modules/@selfui/core/package.json", { name: "@selfui/core", version: "1.1.1", main: "index.js" });
  file("apps/lab/node_modules/@selfui/core/index.js", "module.exports = {};\n");
  assert.match(workspaceResolutionErrors(root).join("\n"), /resolves outside the workspace.*run npm ci/);
});

test("fails closed if a required workspace package cannot be resolved", (t) => {
  const { root, file } = fixture(t);
  file("packages/core/package.json", { name: "@selfui/core", exports: "./missing.js" });
  assert.match(workspaceResolutionErrors(root).join("\n"), /cannot resolve workspace dependency.*run npm ci/);
});
