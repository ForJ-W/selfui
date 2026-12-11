import path from "node:path";
import { fileURLToPath } from "node:url";
import { syncLlmsFiles } from "./llms.mjs";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const check = process.argv.includes("--check");
const result = await syncLlmsFiles(root, { check });

if (!result.ok) {
  for (const message of result.errors) {
    console.error(message);
  }
  console.error(
    'Run "npm run llms:generate" to update generated llms documentation.',
  );
  process.exit(1);
}

console.log(
  check
    ? `llms documentation current: ${result.count} files`
    : `llms documentation updated: ${result.count} files`,
);
