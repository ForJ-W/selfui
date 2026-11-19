import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import typescript from "typescript";
import { auditUI } from "../packages/utils/tooling/ui-policy.mjs";

const root = process.cwd();
const scannedRoots = ["packages", "apps/lab/src"];
const extensions = new Set([".ts", ".tsx", ".css"]);
const forbidden = [
  { pattern: /\bCUN\b/, label: "CUN business name" },
  { pattern: /\bZuo\b/i, label: "Zuo business name" },
  { pattern: /\bHy2\b/i, label: "Hy2 business name" },
  { pattern: /\bWen\b/i, label: "Wen business name" },
  { pattern: /selfing:[^\s"'`]+/i, label: "application-specific storage key" },
  {
    pattern: /data-brand\s*=\s*["'](?:cun|zuo|hy2)["']/i,
    label: "product brand branch",
  },
  {
    pattern: /projectAvatarSource/,
    label: "application-specific avatar routing",
  },
  {
    pattern: /\b(?:localStorage|sessionStorage)\b/,
    label: "authentication runtime storage",
  },
  {
    pattern: /\b(?:HashChangeEvent|PopStateEvent)\b/,
    label: "router-specific auth callback",
  },
  {
    pattern: /\buseSessionRevalidation\b/,
    label: "authentication session policy",
  },
];
const errors = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(full);
      continue;
    }
    if (!extensions.has(path.extname(entry.name))) continue;
    const relative = path.relative(root, full);
    const text = await readFile(full, "utf8");
    for (const rule of forbidden) {
      if (rule.pattern.test(text)) errors.push(`${relative}: ${rule.label}`);
    }
  }
}

for (const directory of scannedRoots) await walk(path.join(root, directory));

for (const [directory, forbiddenImports] of [
  [
    "packages/core/src",
    ["@selfui/application", "@selfui/auth", "@selfui/account"],
  ],
  [
    "packages/utils/src",
    ["@selfui/core", "@selfui/application", "@selfui/auth", "@selfui/account"],
  ],
  ["packages/application/src", ["@selfui/auth", "@selfui/account"]],
  ["packages/auth/src", ["@selfui/application", "@selfui/account"]],
  ["packages/account/src", ["@selfui/application", "@selfui/auth"]],
]) {
  for (const entry of await readdir(path.join(root, directory), {
    withFileTypes: true,
  })) {
    if (!entry.isFile() || ![".ts", ".tsx"].includes(path.extname(entry.name)))
      continue;
    const relative = path.join(directory, entry.name);
    const text = await readFile(path.join(root, relative), "utf8");
    for (const specifier of forbiddenImports) {
      if (text.includes(`"${specifier}"`)) {
        errors.push(`${relative}: forbidden layer dependency ${specifier}`);
      }
    }
  }
}

// The actual Chat view follows the same UI-ownership policy as consumers.
// The outer Lab scenario toolbar is a test fixture, not part of the Chat UI.
const chatSource = "src/applications/ai-agent/chat/";
const labToolbar = new Set(["ChatPreviewControls.tsx", "chat-preview-controls.css"]);
for (const issue of auditUI(path.join(root, "apps/lab"), {
  typescript,
  includeSource: (file) => file.startsWith(chatSource) && !labToolbar.has(file.slice(chatSource.length)),
})) {
  errors.push(`apps/lab/${issue.file}:${issue.line} [${issue.rule}] ${issue.message}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  "boundaries: product neutrality, one-way dependencies, and shared Chat UI verified",
);
