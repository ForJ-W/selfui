// Node-only build tooling, deliberately excluded from the browser utility barrel.
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import * as ts from "typescript";
import {
  auditApplicationReuse,
  auditCanonicalComposition,
  auditUI,
  verifyUIInstallation,
} from "./ui-policy.mjs";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) {
    if (
      !path
        .resolve(root)
        .startsWith(path.resolve(tmpdir()) + path.sep + "selfui-policy-")
    )
      throw new Error("Unexpected cleanup path");
    rmSync(root, { recursive: true, force: true });
  }
});
function fixture(source: string, css = '@import "@selfui/core/styles.css";') {
  const root = mkdtempSync(path.join(tmpdir(), "selfui-policy-"));
  roots.push(root);
  mkdirSync(path.join(root, "src", "features"), { recursive: true });
  writeFileSync(
    path.join(root, "package.json"),
    JSON.stringify({
      dependencies: { "@selfui/core": "0.7.0" },
    }),
  );
  symlinkSync(
    path.resolve("node_modules"),
    path.join(root, "node_modules"),
    "junction",
  );
  writeFileSync(path.join(root, "src", "features", "Page.tsx"), source);
  writeFileSync(path.join(root, "src", "styles.css"), css);
  return root;
}
const audit = (root: string) => auditUI(root, { typescript: ts });
const applicationRoot = "apps/lab/src/applications";
function applicationFixture(
  source: string,
  file = `apps/lab/src/applications/demo/Page.tsx`,
) {
  const root = fixture("<div />");
  const target = path.join(root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, source);
  return root;
}
const auditApplications = (root: string) =>
  auditApplicationReuse(root, {
    typescript: ts,
    sourceRoot: applicationRoot,
  });
const auditComposition = (root: string) =>
  auditCanonicalComposition(root, { typescript: ts, sourceRoot: "src" });
describe("shared UI ownership guard", () => {
  it("allows business composition using shared classes and layout-only utilities", () => {
    expect(
      audit(
        fixture(
          '<Card className="sf-card-actions-inline mt-4"><div className="grid gap-4"><Button>Save</Button></div></Card>',
        ),
      ),
    ).toEqual([]);
  });
  it.each([
    "button",
    "input",
    "textarea",
    "table",
    "details",
    "summary",
    "dialog",
    "svg",
  ])("rejects a native %s even when nested or multiline", (tag) => {
    expect(audit(fixture(`<div>\n<${tag} />\n</div>`))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: "native-widget" }),
      ]),
    );
  });
  it("rejects private CSS including secondary files and token overrides", () => {
    const root = fixture("<div />", ":root { --accent: red; }");
    writeFileSync(
      path.join(root, "src", "features", "skin.css"),
      ".thing { color:red }",
    );
    expect(
      audit(root).filter((e) => e.rule === "private-stylesheet"),
    ).toHaveLength(2);
  });
  it.each([
    'className="private-card"',
    'className="[&_.ui-card]:p-0"',
    'className="bg-red-500"',
    'className={active ? "ui-card" : "shadow-lg"}',
    'style={{ color: "red" }}',
    'role="tablist"',
    "className={customSkin}",
  ])("rejects skin/interaction bypass: %s", (attr) => {
    expect(audit(fixture(`<div ${attr} />`)).length).toBeGreaterThan(0);
  });
  it("scopes the source audit without weakening the default app-wide check", () => {
    const root = fixture("<button />", ".legacy { color: red }");
    writeFileSync(path.join(root, "index.html"), "<html></html>");
    const selected = auditUI(root, {
      typescript: ts,
      includeSource: (file) => file.startsWith("src/features/"),
    });
    expect(selected.map(({ file, rule }) => ({ file, rule }))).toEqual([
      { file: "src/features/Page.tsx", rule: "native-widget" },
    ]);
    expect(audit(root).map(({ rule }) => rule)).toContain("private-bootstrap");
  });
  it("rejects copied entrypoint boot UI even outside src", () => {
    const root = fixture("<div />");
    writeFileSync(
      path.join(root, "index.html"),
      '<html><style>.loading { color:red }</style><body><div id="root" /></body></html>',
    );
    expect(audit(root)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: "private-bootstrap" }),
        expect.objectContaining({ rule: "private-entry-ui" }),
      ]),
    );
  });
  it("rejects local clipboard implementations, while ignoring behavior assertions in tests", () => {
    const root = fixture(
      'navigator.clipboard.writeText("x"); export const Page=()=> <div />;',
    );
    writeFileSync(
      path.join(root, "src", "Page.test.tsx"),
      '<button style={{ color: "red" }} />',
    );
    expect(audit(root)).toEqual([
      expect.objectContaining({ rule: "private-ui-behavior" }),
    ]);
  });
});

describe("application public reuse guard", () => {
  it("accepts JSX that composes a runtime public capability", () => {
    const root = applicationFixture(
      'import { Card } from "@selfui/core";\nexport default function Page() { return <Card />; }',
    );
    expect(auditApplications(root)).toEqual([]);
  });

  it.each([
    'import { useState } from "react";\nexport default function Page() { useState(0); return <div />; }',
    'import type { CardProps } from "@selfui/core";\nexport default function Page() { return <div {...({} as CardProps)} />; }',
    'import "@selfui/core/styles.css";\nexport default function Page() { return <div />; }',
  ])("rejects local-only application JSX: %s", (source) => {
    expect(auditApplications(applicationFixture(source))).toEqual([
      expect.objectContaining({
        file: "apps/lab/src/applications/demo/Page.tsx",
        rule: "application-public-import",
      }),
    ]);
  });

  it("rejects relative workspace-package and package-internal source imports", () => {
    const root = applicationFixture(
      [
        'import { Card } from "@selfui/core";',
        'import { hidden } from "../../../../../packages/core/src/index";',
        'import { internals } from "@selfui/application/src/chat";',
        "export default function Page() { return <Card>{hidden}{internals}</Card>; }",
      ].join("\n"),
    );
    expect(
      auditApplications(root).filter(
        ({ rule }) => rule === "package-internal-import",
      ),
    ).toHaveLength(2);
  });

  it("supports exact preview-harness exclusions without directory-wide bypasses", () => {
    const file = "apps/lab/src/applications/FeaturePreviewDocument.tsx";
    const root = applicationFixture("<div />", file);
    expect(
      auditApplicationReuse(root, {
        typescript: ts,
        sourceRoot: applicationRoot,
        includeSource: (source) => source !== file,
      }),
    ).toEqual([]);
  });
});

describe("canonical application composition guard", () => {
  const canonical =
    'import {\n  ChatConversationSidebar,\n  useChatConversationActions,\n} from "@selfui/application";\nexport default function Page() {\n  const actions = useChatConversationActions({ conversations: [], commands: {} });\n  return <>\n    <ChatConversationSidebar actions={actions} conversations={[]} preferences={{}} onPreferencesChange={() => {}} onSelect={() => {}} searchOpen={false} onSearchOpenChange={() => {}} />\n    {actions.dialogs}\n  </>;\n}';
  it("accepts the canonical sidebar, action hook and dialog composition", () => {
    expect(auditComposition(fixture(canonical))).toEqual([]);
  });
  it.each(["ChatHistorySidebar", "ChatSessionNavigation"])(
    "rejects a host-composed low-level chat shell: %s",
    (component) => {
      const root = fixture(
        `import { ${component} } from "@selfui/application";\nexport default function Page() { return <${component} items={[]} onSelect={() => {}} />; }`,
      );
      expect(auditComposition(root)).toContainEqual(
        expect.objectContaining({
          rule: "canonical-component-required",
        }),
      );
    },
  );
  it("requires the public action hook for the canonical sidebar", () => {
    const root = fixture(
      `import { ChatConversationSidebar } from "@selfui/application";\nexport default function Page() { return <ChatConversationSidebar />; }`,
    );
    expect(auditComposition(root)).toContainEqual(
      expect.objectContaining({ rule: "canonical-actions-required" }),
    );
  });
  it("requires the hook result to drive actions and mounted confirmation dialogs", () => {
    const noActions = fixture(
      `import { ChatConversationSidebar, useChatConversationActions } from "@selfui/application";\nexport default function Page() {\n  const actions = useChatConversationActions({ conversations: [], commands: {} });\n  return <><ChatConversationSidebar />{actions.dialogs}</>;\n}`,
    );
    expect(auditComposition(noActions)).toContainEqual(
      expect.objectContaining({ rule: "canonical-actions-wiring" }),
    );
    const noDialogs = fixture(
      `import { ChatConversationSidebar, useChatConversationActions } from "@selfui/application";\nexport default function Page() {\n  const actions = useChatConversationActions({ conversations: [], commands: {} });\n  return <ChatConversationSidebar actions={actions} conversations={[]} />;\n}`,
    );
    expect(auditComposition(noDialogs)).toContainEqual(
      expect.objectContaining({ rule: "canonical-dialogs-required" }),
    );
  });
});

describe("published installation provenance", () => {
  const version = "0.7.0";
  const gitHead = "a".repeat(40);
  const integrity = `sha512-${Buffer.alloc(64).toString("base64")}`;
  const registry = "https://for.shenmo.club/api/packages/pub/npm/";
  const tarball = `${registry}@selfui%2Fcore/-/${version}/@selfui%2Fcore-${version}.tgz`;
  const save = (root: string, file: string, value: unknown) =>
    writeFileSync(path.join(root, file), JSON.stringify(value));
  const edit = (root: string, file: string, update: (value: any) => void) => {
    const value = JSON.parse(readFileSync(path.join(root, file), "utf8"));
    update(value);
    save(root, file, value);
  };
  function installation() {
    const root = mkdtempSync(path.join(tmpdir(), "selfui-policy-"));
    roots.push(root);
    mkdirSync(path.join(root, "node_modules/@selfui/core"), {
      recursive: true,
    });
    save(root, "node_modules/@selfui/core/package.json", {
      name: "@selfui/core",
      version,
    });
    save(root, "package.json", { dependencies: { "@selfui/core": version } });
    save(root, "package-lock.json", {
      packages: {
        "": { dependencies: { "@selfui/core": version } },
        "node_modules/@selfui/core": { version, integrity, resolved: tarball },
      },
    });
    save(root, "selfui-release.json", {
      source: "npm-registry",
      registry,
      version,
      packages: { "@selfui/core": { version, gitHead, integrity, tarball } },
    });
    return root;
  }
  it("accepts one exact published release without a sibling workspace", () => {
    expect(verifyUIInstallation(installation())).toEqual([]);
  });
  it("supports npm's omit-lockfile-registry-resolved while retaining integrity", () => {
    const root = installation();
    edit(root, "package-lock.json", (lock) => {
      delete lock.packages["node_modules/@selfui/core"].resolved;
    });
    expect(verifyUIInstallation(root)).toEqual([]);
  });
  it.each([
    "file:../selfui/core",
    "file:vendor/selfui/core.tgz",
    "link:../core",
    "workspace:*",
    "https://example.com/core.tgz",
    "git+https://example.com/core.git",
    "^0.7.0",
    "latest",
    "0.7.0-dev.1",
  ])("rejects non-exact registry dependencies: %s", (spec) => {
    const root = installation();
    edit(root, "package.json", (pkg) => {
      pkg.dependencies["@selfui/core"] = spec;
    });
    expect(verifyUIInstallation(root)).toContainEqual(
      expect.stringContaining("expected exact stable registry version"),
    );
  });
  it("rejects local provenance and restored vendor archives", () => {
    const root = installation();
    edit(root, "selfui-release.json", (release) => {
      release.source = "local-directory";
      release.packages["@selfui/core"].workspace = "../core";
    });
    mkdirSync(path.join(root, "vendor/selfui"), { recursive: true });
    expect(verifyUIInstallation(root)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("official npm registry"),
        expect.stringContaining("local workspace snapshots"),
        expect.stringContaining("Do not restore vendor"),
      ]),
    );
  });
  it.each(["link", "integrity", "resolved", "version", "root"])(
    "rejects a tampered lock %s",
    (field) => {
      const root = installation();
      edit(root, "package-lock.json", (lock) => {
        const entry = lock.packages["node_modules/@selfui/core"];
        if (field === "link") entry.link = true;
        if (field === "integrity") entry.integrity = "sha512-wrong";
        if (field === "resolved") entry.resolved = "file:../core";
        if (field === "version") entry.version = "0.6.1";
        if (field === "root")
          lock.packages[""].dependencies["@selfui/core"] = "file:../core";
      });
      expect(verifyUIInstallation(root)).toContainEqual(
        expect.stringContaining("lock must match"),
      );
    },
  );
  it("rejects nested mixed versions and source workspace lock entries", () => {
    const root = installation();
    edit(root, "package-lock.json", (lock) => {
      lock.packages["node_modules/other/node_modules/@selfui/core"] = {
        version: "0.6.1",
      };
      lock.packages["../selfui/packages/core"] = {
        name: "@selfui/core",
        version,
      };
    });
    expect(verifyUIInstallation(root)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("mixed or non-registry"),
        expect.stringContaining("local workspace lock entries"),
      ]),
    );
  });
  it.each(["version", "registry", "gitHead", "integrity", "tarball"])(
    "rejects missing or invalid published provenance: %s",
    (field) => {
      const root = installation();
      edit(root, "selfui-release.json", (release) => {
        if (field === "version") release.version = "0.7.0-dev.1";
        else if (field === "registry")
          release.registry = "https://example.com/";
        else delete release.packages["@selfui/core"][field];
      });
      expect(verifyUIInstallation(root).length).toBeGreaterThan(0);
    },
  );
  it("reports an installed version mismatch and missing provenance files", () => {
    const root = installation();
    save(root, "node_modules/@selfui/core/package.json", {
      name: "@selfui/core",
      version: "0.6.1",
    });
    expect(verifyUIInstallation(root)).toContainEqual(
      expect.stringContaining("installed package name/version differs"),
    );
    writeFileSync(path.join(root, "selfui-release.json"), "not JSON");
    expect(verifyUIInstallation(root)).toContainEqual(
      expect.stringContaining("missing or invalid JSON"),
    );
  });
});
