import { existsSync } from "node:fs";
import path from "node:path";

const MAX_PARENT_STEPS = 6;
const VIRTUAL_DEVTOOLS_ID = "/@selfui-local-devtools.tsx";
const RESOLVED_DEVTOOLS_ID = "\0selfui-local-devtools.tsx";
const CORE_ENTRY_SEGMENTS = ["packages", "core", "src", "index.tsx"];

const DEDUPE_PACKAGES = ["react", "react-dom", "lucide-react"];
const INTERNAL_PACKAGES = [
  "@selfui/core",
  "@selfui/application",
  "@selfui/auth",
  "@selfui/account",
  "@selfui/utils",
];

const LOCAL_ALIAS_ENTRIES = [
  ["@selfui/core/styles.css", "packages/core/src/styles.css"],
  ["@selfui/core/devtools.css", "packages/core/src/devtools/styles.css"],
  ["@selfui/core/devtools", "packages/core/src/devtools/index.ts"],
  [
    "@selfui/core/embedded-scroll-area",
    "packages/core/src/embedded-scroll-area.ts",
  ],
  ["@selfui/core", "packages/core/src/index.tsx"],
  ["@selfui/application/styles.css", "packages/application/src/styles.css"],
  [
    "@selfui/application/data-workspace.css",
    "packages/application/src/data-workspace.css",
  ],
  ["@selfui/application", "packages/application/src/index.tsx"],
  ["@selfui/auth/styles.css", "packages/auth/src/styles.css"],
  ["@selfui/auth/boot", "packages/auth/src/boot.mjs"],
  ["@selfui/auth", "packages/auth/src/index.ts"],
  ["@selfui/account/styles.css", "packages/account/src/styles.css"],
  ["@selfui/account", "packages/account/src/index.tsx"],
  ["@selfui/utils", "packages/utils/src/index.ts"],
];

const DEVTOOLS_VIRTUAL_SOURCE = [
  'import "@selfui/core/devtools.css";',
  'import { createElement } from "react";',
  'import { createRoot } from "react-dom/client";',
  'import { SelfUIInspector } from "@selfui/core/devtools";',
  "",
  "function mountLocalSelfUIDevtools() {",
  '  if (typeof document === "undefined" || !document.body) return;',
  '  if (document.querySelector(\'[data-sf-devtools="true"]\')) return;',
  '  if (document.querySelector(\'[data-selfui-local-devtools-host="true"]\')) return;',
  '  const host = document.createElement("div");',
  '  host.setAttribute("data-selfui-local-devtools-host", "true");',
  "  document.body.appendChild(host);",
  "  createRoot(host).render(createElement(SelfUIInspector));",
  "}",
  "",
  "function scheduleLocalSelfUIDevtools() {",
  "  setTimeout(mountLocalSelfUIDevtools, 0);",
  "}",
  "",
  'if (typeof document !== "undefined") {',
  '  if (document.readyState === "loading") {',
  '    document.addEventListener("DOMContentLoaded", scheduleLocalSelfUIDevtools, { once: true });',
  "  } else {",
  "    scheduleLocalSelfUIDevtools();",
  "  }",
  "}",
  "",
].join("\n");

function hasLocalSelfUICoreEntry(candidateDir) {
  if (!candidateDir) return false;
  return existsSync(path.join(candidateDir, ...CORE_ENTRY_SEGMENTS));
}

function normalizeAliases(alias) {
  if (!alias) return [];
  if (Array.isArray(alias)) return [...alias];
  if (typeof alias === "object") {
    return Object.entries(alias).map(([find, replacement]) => ({
      find,
      replacement,
    }));
  }
  return [];
}

function mergeUnique(existing, additions) {
  const merged = Array.isArray(existing) ? [...existing] : [];
  for (const item of additions) {
    if (!merged.includes(item)) merged.push(item);
  }
  return merged;
}

export function findLocalSelfUIRoot(
  startDir = process.cwd(),
  env = process.env,
) {
  const runtimeEnv = env ?? {};
  if (runtimeEnv.SELFUI_LOCAL_SOURCE === "0") return null;
  if (
    (runtimeEnv.CI === "true" || runtimeEnv.CI === "1") &&
    runtimeEnv.SELFUI_LOCAL_SOURCE !== "1"
  ) {
    return null;
  }

  if (runtimeEnv.SELFUI_LOCAL_DIR) {
    const explicitRoot = path.resolve(runtimeEnv.SELFUI_LOCAL_DIR);
    return hasLocalSelfUICoreEntry(explicitRoot) ? explicitRoot : null;
  }

  let currentDir = path.resolve(startDir);
  for (let depth = 0; depth <= MAX_PARENT_STEPS; depth += 1) {
    for (const segments of [["ui", "selfui"], ["selfui"]]) {
      const candidate = path.join(currentDir, ...segments);
      if (hasLocalSelfUICoreEntry(candidate)) return candidate;
    }
    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) break;
    currentDir = parentDir;
  }

  return null;
}

export function createLocalSelfUIAliases(selfuiRoot) {
  const resolvedRoot = path.resolve(selfuiRoot);
  return LOCAL_ALIAS_ENTRIES.map(([find, relativeTarget]) => ({
    find,
    replacement: path.join(resolvedRoot, ...relativeTarget.split("/")),
  }));
}

export function selfuiLocalSource(options = {}) {
  const selfuiRoot =
    options.enabled === false
      ? null
      : options.root
        ? path.resolve(options.root)
        : findLocalSelfUIRoot(options.startDir, options.env);

  if (!selfuiRoot || !hasLocalSelfUICoreEntry(selfuiRoot)) {
    return {
      name: "selfui:local-source",
      apply: "serve",
    };
  }

  const injectDevtools = options.injectDevtools !== false;
  const plugin = {
    name: "selfui:local-source",
    apply: "serve",
    config(userConfig) {
      const localAliases = createLocalSelfUIAliases(selfuiRoot);
      const existingAliases = normalizeAliases(userConfig?.resolve?.alias);
      return {
        resolve: {
          alias: [...localAliases, ...existingAliases],
          dedupe: mergeUnique(userConfig?.resolve?.dedupe, DEDUPE_PACKAGES),
        },
        optimizeDeps: {
          exclude: mergeUnique(
            userConfig?.optimizeDeps?.exclude,
            INTERNAL_PACKAGES,
          ),
        },
        server: {
          fs: {
            allow: mergeUnique(userConfig?.server?.fs?.allow, [
              path.resolve(userConfig?.root ?? process.cwd()),
              selfuiRoot,
            ]),
          },
        },
      };
    },
    configureServer(server) {
      const message = `[selfui:local] Using local SelfUI source: ${selfuiRoot} (set SELFUI_LOCAL_SOURCE=0 to use npm packages)`;
      if (typeof server?.config?.logger?.info === "function") {
        server.config.logger.info(message);
      } else {
        console.info(message);
      }
    },
  };

  if (injectDevtools) {
    let resolvedBase = "/";
    plugin.configResolved = (config) => {
      const raw = typeof config?.base === "string" ? config.base : "/";
      if (!raw || raw === "./") {
        resolvedBase = "/";
      } else {
        resolvedBase = raw.endsWith("/") ? raw : `${raw}/`;
      }
    };
    plugin.resolveId = (id) =>
      id === VIRTUAL_DEVTOOLS_ID || id.endsWith(VIRTUAL_DEVTOOLS_ID)
        ? RESOLVED_DEVTOOLS_ID
        : null;
    plugin.load = (id) =>
      id === RESOLVED_DEVTOOLS_ID ? DEVTOOLS_VIRTUAL_SOURCE : null;
    plugin.transformIndexHtml = () => [
      {
        tag: "script",
        attrs: {
          type: "module",
          src: `${resolvedBase}${VIRTUAL_DEVTOOLS_ID.slice(1)}`,
        },
        injectTo: "body",
      },
    ];
  }

  return plugin;
}
