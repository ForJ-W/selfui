import { readFileSync, readdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

// The library lab must exercise this checkout, not a stale nested npm copy.
export function workspaceResolutionErrors(root) {
  const packages = readdirSync(path.join(root, "packages"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(root, "packages", entry.name));
  const owners = new Map(packages.map((directory) => [
    JSON.parse(readFileSync(path.join(directory, "package.json"), "utf8")).name,
    realpathSync(directory),
  ]));
  const errors = [];
  for (const directory of [...packages, path.join(root, "apps/lab")]) {
    const manifestPath = path.join(directory, "package.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const resolve = createRequire(manifestPath).resolve;
    for (const name of Object.keys(manifest.dependencies ?? {})) {
      if (!owners.has(name)) continue;
      try {
        const actual = realpathSync(resolve(name));
        const expected = owners.get(name);
        if (!actual.startsWith(expected + path.sep)) {
          errors.push(`${manifest.name}: ${name} resolves outside the workspace (${actual}); run npm ci`);
        }
      } catch {
        errors.push(`${manifest.name}: cannot resolve workspace dependency ${name}; run npm ci`);
      }
    }
  }
  return errors;
}
