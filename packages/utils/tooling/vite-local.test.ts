// Node-only dev server tooling, excluded from the browser utility barrel.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createLocalSelfUIAliases,
  findLocalSelfUIRoot,
  selfuiLocalSource,
} from "./vite-local.mjs";

const tempRoots: string[] = [];
const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);

afterEach(() => {
  for (const dir of tempRoots.splice(0)) {
    if (
      !path
        .resolve(dir)
        .startsWith(path.resolve(tmpdir()) + path.sep + "selfui-vite-local-")
    ) {
      throw new Error("Unexpected cleanup path");
    }
    rmSync(dir, { recursive: true, force: true });
  }
});

function createTempDir() {
  const dir = mkdtempSync(path.join(tmpdir(), "selfui-vite-local-"));
  tempRoots.push(dir);
  return dir;
}

function createFakeSelfUICheckout(root: string) {
  const coreEntry = path.join(root, "packages", "core", "src", "index.tsx");
  mkdirSync(path.dirname(coreEntry), { recursive: true });
  writeFileSync(coreEntry, "export {};\n", "utf8");
  return root;
}

describe("findLocalSelfUIRoot", () => {
  it("walks up parent directories to find ui/selfui", () => {
    const base = createTempDir();
    const checkout = createFakeSelfUICheckout(path.join(base, "ui", "selfui"));
    const appDir = path.join(base, "apps", "consumer", "web");
    mkdirSync(appDir, { recursive: true });

    expect(findLocalSelfUIRoot(appDir, {})).toBe(checkout);
  });

  it("walks up parent directories to find selfui", () => {
    const base = createTempDir();
    const checkout = createFakeSelfUICheckout(path.join(base, "selfui"));
    const appDir = path.join(base, "apps", "consumer");
    mkdirSync(appDir, { recursive: true });

    expect(findLocalSelfUIRoot(appDir, {})).toBe(checkout);
  });

  it("stops walking up after 6 parent directories", () => {
    const base = createTempDir();
    createFakeSelfUICheckout(path.join(base, "ui", "selfui"));
    const atLimit = path.join(base, "a", "b", "c", "d", "e", "f");
    const beyondLimit = path.join(atLimit, "g");
    mkdirSync(beyondLimit, { recursive: true });

    expect(findLocalSelfUIRoot(atLimit, {})).toBe(
      path.join(base, "ui", "selfui"),
    );
    expect(findLocalSelfUIRoot(beyondLimit, {})).toBeNull();
  });

  it("supports SELFUI_LOCAL_DIR when valid and returns null when invalid", () => {
    const base = createTempDir();
    const valid = createFakeSelfUICheckout(path.join(base, "custom-checkout"));
    const invalid = path.join(base, "missing-checkout");
    mkdirSync(invalid, { recursive: true });

    expect(findLocalSelfUIRoot(base, { SELFUI_LOCAL_DIR: valid })).toBe(valid);
    expect(findLocalSelfUIRoot(base, { SELFUI_LOCAL_DIR: invalid })).toBeNull();
  });

  it("returns null when SELFUI_LOCAL_SOURCE=0", () => {
    const base = createTempDir();
    const valid = createFakeSelfUICheckout(path.join(base, "ui", "selfui"));

    expect(
      findLocalSelfUIRoot(base, {
        SELFUI_LOCAL_DIR: valid,
        SELFUI_LOCAL_SOURCE: "0",
      }),
    ).toBeNull();
  });

  it("returns null under CI unless SELFUI_LOCAL_SOURCE=1", () => {
    const base = createTempDir();
    const valid = createFakeSelfUICheckout(path.join(base, "ui", "selfui"));

    expect(findLocalSelfUIRoot(base, { CI: "true" })).toBeNull();
    expect(findLocalSelfUIRoot(base, { CI: "1" })).toBeNull();
    expect(
      findLocalSelfUIRoot(base, { CI: "true", SELFUI_LOCAL_SOURCE: "1" }),
    ).toBe(valid);
    expect(
      findLocalSelfUIRoot(base, { CI: "1", SELFUI_LOCAL_SOURCE: "1" }),
    ).toBe(valid);
  });
});

describe("createLocalSelfUIAliases", () => {
  it("places every subpath alias strictly before its package root alias", () => {
    const aliases = createLocalSelfUIAliases(repoRoot);
    const indexOf = (specifier: string) =>
      aliases.findIndex((entry) => entry.find === specifier);

    for (const pkg of [
      "@selfui/core",
      "@selfui/application",
      "@selfui/auth",
      "@selfui/account",
    ]) {
      const rootIdx = indexOf(pkg);
      expect(rootIdx).toBeGreaterThan(-1);
      const subpaths = aliases
        .map((entry, idx) => ({ find: entry.find, idx }))
        .filter((entry) => entry.find.startsWith(`${pkg}/`));
      expect(subpaths.length).toBeGreaterThan(0);
      for (const subpath of subpaths) {
        expect(subpath.idx).toBeLessThan(rootIdx);
      }
    }

    for (const entry of aliases) {
      expect(existsSync(entry.replacement)).toBe(true);
    }
  });
});

describe("selfuiLocalSource", () => {
  it("returns a passive serve-only plugin when disabled or no checkout exists", () => {
    const base = createTempDir();
    const disabled = selfuiLocalSource({
      root: repoRoot,
      enabled: false,
    });
    expect(disabled).toEqual({
      name: "selfui:local-source",
      apply: "serve",
    });

    const missing = selfuiLocalSource({ startDir: base, env: {} });
    expect(missing).toEqual({
      name: "selfui:local-source",
      apply: "serve",
    });
  });

  it("prepends aliases for array and object configs and merges dedupe, optimizeDeps, and fs.allow", () => {
    const plugin = selfuiLocalSource({ root: repoRoot });
    expect(plugin.name).toBe("selfui:local-source");
    expect(plugin.apply).toBe("serve");

    const fromArray = plugin.config?.({
      root: "/consumer-app",
      resolve: {
        alias: [{ find: "@", replacement: "/app/src" }],
        dedupe: ["react", "custom-lib"],
      },
      optimizeDeps: {
        exclude: ["@selfui/core", "some-dep"],
      },
      server: {
        fs: {
          allow: ["/app"],
        },
      },
    });

    const expectedAliases = createLocalSelfUIAliases(repoRoot);
    expect(fromArray?.resolve.alias).toEqual([
      ...expectedAliases,
      { find: "@", replacement: "/app/src" },
    ]);
    expect(fromArray?.resolve.dedupe).toEqual([
      "react",
      "custom-lib",
      "react-dom",
      "lucide-react",
    ]);
    expect(fromArray?.optimizeDeps.exclude).toEqual([
      "@selfui/core",
      "some-dep",
      "@selfui/application",
      "@selfui/auth",
      "@selfui/account",
      "@selfui/utils",
    ]);
    expect(fromArray?.server.fs.allow).toEqual([
      "/app",
      path.resolve("/consumer-app"),
      repoRoot,
    ]);

    const fromRecord = plugin.config?.({
      resolve: {
        alias: {
          "@": "/app/src",
          "@components": "/app/src/components",
        },
      },
    });
    expect(fromRecord?.resolve.alias).toEqual([
      ...expectedAliases,
      { find: "@", replacement: "/app/src" },
      { find: "@components", replacement: "/app/src/components" },
    ]);
  });

  it("injects the devtools virtual module by default and skips duplicate mounts", () => {
    const plugin = selfuiLocalSource({ root: repoRoot });
    const resolved = plugin.resolveId?.("/@selfui-local-devtools.tsx");
    expect(resolved).toBe("\0selfui-local-devtools.tsx");
    expect(plugin.resolveId?.("/ui/@selfui-local-devtools.tsx")).toBe(
      "\0selfui-local-devtools.tsx",
    );
    expect(plugin.resolveId?.("/other.tsx")).toBeNull();

    const code = plugin.load?.("\0selfui-local-devtools.tsx");
    expect(code).toContain('import "@selfui/core/devtools.css";');
    expect(code).toContain('import { SelfUIInspector } from "@selfui/core/devtools";');
    expect(code).toContain('data-sf-devtools="true"');
    expect(code).toContain("data-selfui-local-devtools-host");
    expect(plugin.load?.("/other.tsx")).toBeNull();

    expect(plugin.transformIndexHtml?.()).toEqual([
      {
        tag: "script",
        attrs: { type: "module", src: "/@selfui-local-devtools.tsx" },
        injectTo: "body",
      },
    ]);

    plugin.configResolved?.({ base: "/ui/" });
    expect(plugin.transformIndexHtml?.()).toEqual([
      {
        tag: "script",
        attrs: { type: "module", src: "/ui/@selfui-local-devtools.tsx" },
        injectTo: "body",
      },
    ]);
  });

  it("omits virtual module and HTML injection hooks when injectDevtools is false", () => {
    const plugin = selfuiLocalSource({
      root: repoRoot,
      injectDevtools: false,
    });
    expect(plugin.resolveId).toBeUndefined();
    expect(plugin.load).toBeUndefined();
    expect(plugin.transformIndexHtml).toBeUndefined();
  });

  it("logs the active local source path during configureServer", () => {
    const info = vi.fn();
    const plugin = selfuiLocalSource({ root: repoRoot });
    plugin.configureServer?.({ config: { logger: { info } } });

    expect(info).toHaveBeenCalledWith(
      `[selfui:local] Using local SelfUI source: ${repoRoot} (set SELFUI_LOCAL_SOURCE=0 to use npm packages)`,
    );
  });
});
