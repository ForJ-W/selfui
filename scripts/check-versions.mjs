import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { workspaceResolutionErrors } from "./workspace-resolution.mjs";

const root = process.cwd();
const publicPackages = [
  "packages/core",
  "packages/utils",
  "packages/application",
  "packages/auth",
  "packages/account",
];
const rootPackage = JSON.parse(
  await readFile(path.join(root, "package.json"), "utf8"),
);
const errors = [];

for (const directory of publicPackages) {
  const manifestPath = path.join(root, directory, "package.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest.version !== rootPackage.version) {
    errors.push(
      `${manifest.name}: version ${manifest.version} does not match workspace ${rootPackage.version}`,
    );
  }
  for (const [name, range] of Object.entries(manifest.dependencies ?? {})) {
    if (name.startsWith("@selfui/") && range !== rootPackage.version) {
      errors.push(
        `${manifest.name}: dependency ${name} must be ${rootPackage.version}`,
      );
    }
  }
}

const labPackage = JSON.parse(
  await readFile(path.join(root, "apps/lab/package.json"), "utf8"),
);
if (labPackage.version !== rootPackage.version) {
  errors.push(`@selfui/lab: version must be ${rootPackage.version}`);
}
for (const [name, range] of Object.entries(labPackage.dependencies ?? {})) {
  if (name.startsWith("@selfui/") && range !== rootPackage.version) {
    errors.push(
      `@selfui/lab: dependency ${name} must be ${rootPackage.version}`,
    );
  }
}

errors.push(...workspaceResolutionErrors(root));

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `versions: ${publicPackages.length} packages and lab at ${rootPackage.version}`,
);
