import { createRequire } from "node:module";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import typescript from "typescript";

export const SITE_ORIGIN = "https://selfui.shenmo.club";
export const REPO_BROWSE_ORIGIN = "https://for.shenmo.club/ui/selfui/src/branch/main";
export const REGISTRY_URL = "https://for.shenmo.club/api/packages/ui/npm/";
export const PACKAGE_ORDER = ["utils", "core", "application", "auth", "account"];

const CATEGORY_FILES = new Map([
  ["core", "apps/lab/public/llms/packages-core.md"],
  ["application", "apps/lab/public/llms/packages-application.md"],
  ["chat", "apps/lab/public/llms/packages-chat.md"],
  ["auth", "apps/lab/public/llms/packages-auth.md"],
  ["account", "apps/lab/public/llms/packages-account.md"],
  ["utils", "apps/lab/public/llms/packages-utils.md"],
]);

const FULL_DOC_ORDER = [
  "apps/lab/public/llms/getting-started.md",
  "apps/lab/public/llms/foundations.md",
  "apps/lab/public/llms/ui-ownership.md",
  "apps/lab/public/llms/packages-core.md",
  "apps/lab/public/llms/packages-application.md",
  "apps/lab/public/llms/packages-chat.md",
  "apps/lab/public/llms/packages-auth.md",
  "apps/lab/public/llms/packages-account.md",
  "apps/lab/public/llms/packages-utils.md",
  "apps/lab/public/llms/applications.md",
  "apps/lab/public/llms/native.md",
];

function normalizeLf(text) {
  return `${text.replace(/\r\n/g, "\n").replace(/\n+$/g, "")}\n`;
}

function escapeTableCell(value) {
  return String(value ?? "")
    .replace(/\r?\n+/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

function markdownTable(headers, rows) {
  const head = `| ${headers.map(escapeTableCell).join(" | ")} |`;
  const divider = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map(
    (row) => `| ${row.map(escapeTableCell).join(" | ")} |`,
  );
  return [head, divider, ...body].join("\n");
}

function codeFence(code, lang = "") {
  const text = String(code ?? "").replace(/\r\n/g, "\n").replace(/\n+$/g, "");
  const runs = text.match(/`+/g) ?? [];
  const maxRun = runs.reduce((max, run) => Math.max(max, run.length), 0);
  const fence = "`".repeat(Math.max(3, maxRun + 1));
  return `${fence}${lang}\n${text}\n${fence}`;
}

function stripLeadingH1(markdown) {
  return normalizeLf(markdown).replace(/^# [^\n]+\n+/, "");
}

function demoteHeadings(markdown, levels = 1) {
  const lines = normalizeLf(markdown).split("\n");
  let activeFence = null;
  return lines
    .map((line) => {
      if (activeFence) {
        const closeMatch = line.match(/^(`{3,}|~{3,})\s*$/);
        if (
          closeMatch &&
          closeMatch[1][0] === activeFence.char &&
          closeMatch[1].length >= activeFence.length
        ) {
          activeFence = null;
        }
        return line;
      }
      const openMatch = line.match(/^(`{3,}|~{3,})/);
      if (openMatch) {
        activeFence = {
          char: openMatch[1][0],
          length: openMatch[1].length,
        };
        return line;
      }
      return line.replace(/^(#{1,6})(\s+)/, (_, hashes, space) => {
        const nextLevel = Math.min(6, hashes.length + levels);
        return `${"#".repeat(nextLevel)}${space}`;
      });
    })
    .join("\n");
}

function rewriteRepoDocLinks(markdown) {
  return markdown
    .replaceAll("./native.md", `${SITE_ORIGIN}/llms/native.md`)
    .replaceAll("./chat.md", `${SITE_ORIGIN}/llms/packages-chat.md`)
    .replaceAll("./catalog.md", `${SITE_ORIGIN}/llms/getting-started.md`)
    .replace(/\]\(\.\.\/([^)]+)\)/g, `](${REPO_BROWSE_ORIGIN}/$1)`);
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

/**
 * Compile and load the pure-TypeScript Lab documentation and application
 * registries in an isolated temporary directory so Node scripts can consume the
 * exact runtime data without duplicating metadata.
 */
export async function loadLabRegistries(root) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "selfui-llms-"));
  try {
    await writeFile(
      path.join(tempDir, "package.json"),
      `${JSON.stringify({ type: "commonjs" })}\n`,
      "utf8",
    );
    const entries = [
      path.join(root, "apps/lab/src/docs/index.ts"),
      path.join(root, "apps/lab/src/docs/foundations.ts"),
      path.join(root, "apps/lab/src/applications/registry.ts"),
    ];
    const program = typescript.createProgram(entries, {
      module: typescript.ModuleKind.CommonJS,
      target: typescript.ScriptTarget.ES2022,
      moduleResolution: typescript.ModuleResolutionKind.Bundler,
      esModuleInterop: true,
      resolveJsonModule: true,
      skipLibCheck: true,
      rootDir: root,
      outDir: tempDir,
    });
    const emitResult = program.emit();
    if (emitResult.emitSkipped) {
      const messages = emitResult.diagnostics.map((diag) =>
        typescript.flattenDiagnosticMessageText(diag.messageText, "\n"),
      );
      throw new Error(`Failed to emit Lab registries:\n${messages.join("\n")}`);
    }
    const requireFromTemp = createRequire(import.meta.url);
    const docsModule = requireFromTemp(
      path.join(tempDir, "apps/lab/src/docs/index.js"),
    );
    const foundationsModule = requireFromTemp(
      path.join(tempDir, "apps/lab/src/docs/foundations.js"),
    );
    const applicationsModule = requireFromTemp(
      path.join(tempDir, "apps/lab/src/applications/registry.js"),
    );
    return {
      componentDocs: docsModule.componentDocs,
      docCategories: docsModule.docCategories,
      docById: docsModule.docById,
      collectionForDoc: docsModule.collectionForDoc,
      foundations: foundationsModule,
      applications: applicationsModule.applications,
    };
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

function buildGettingStarted(version, packages) {
  const packageRows = packages.map((pkg) => {
    const internalDeps = Object.keys(pkg.dependencies ?? {}).filter((name) =>
      name.startsWith("@selfui/"),
    );
    const exportsList = Object.keys(pkg.exports ?? {})
      .map((entry) =>
        entry === "."
          ? `\`${pkg.name}\``
          : `\`${pkg.name}/${entry.replace(/^\.\//, "")}\``,
      )
      .join(", ");
    return [
      `\`${pkg.name}\``,
      pkg.version,
      internalDeps.length
        ? internalDeps.map((dep) => `\`${dep}\``).join(", ")
        : "None",
      exportsList || "-",
      pkg.description ?? "",
    ];
  });

  return normalizeLf(`# SelfUI Getting Started & Package Architecture

> Version: \`${version}\` · Website: ${SITE_ORIGIN}/ · Registry: ${REGISTRY_URL}

SelfUI is a product-neutral, multi-renderer UI design system. Web uses React DOM (\`react\` / \`react-dom\` \`^19.0.0\`); Windows, macOS, iOS, and Android use their native platform UI toolkits driven by shared contracts in \`native/contracts/\`.

## Installation

Configure the scoped Forgejo npm registry in your consumer \`.npmrc\` (without committing credentials):

${codeFence(
  `@selfui:registry=${REGISTRY_URL}\n//for.shenmo.club/api/packages/ui/npm/:_authToken=\${FORGEJO_TOKEN}`,
  "ini",
)}

Install exact stable versions from the official registry. Local \`file:\`, \`link:\`, \`workspace:\`, Git/URL, archive, vendor, and prerelease dependencies are forbidden in consumer repositories:

${codeFence(
  `npm install --save-exact @selfui/core@${version} @selfui/utils@${version}\n# Install additional layers as needed:\nnpm install --save-exact @selfui/application@${version} @selfui/auth@${version} @selfui/account@${version}`,
  "bash",
)}

## Importing Components and Styles

Import package stylesheets once at the application entry point:

${codeFence(
  `import "@selfui/core/styles.css";\nimport "@selfui/application/styles.css";\nimport "@selfui/auth/styles.css";\nimport "@selfui/account/styles.css";\n\nimport { Button, Field, Input, Pagination } from "@selfui/core";\nimport { formatBytes, parseHttpUrl } from "@selfui/utils";\nimport { AppShell } from "@selfui/application";\nimport { AuthLayout } from "@selfui/auth";\nimport { AccountSettings } from "@selfui/account";`,
  "tsx",
)}

- \`@selfui/utils\` has zero React dependency.
- \`@selfui/core\`, \`@selfui/application\`, \`@selfui/auth\`, and \`@selfui/account\` declare \`react\` and \`react-dom\` (\`^19.0.0\`) as peer dependencies.
- \`@selfui/auth/boot\` provides build-time critical HTML/CSS bootstrap helpers (\`selfuiBoot()\`, \`renderSelfUIBoot()\`).
- \`@selfui/utils/ui-policy\` provides Node-only AST and installation policy checks (\`auditUI\`, \`auditApplicationReuse\`, \`auditCanonicalComposition\`, \`verifyUIInstallation\`).

## Packages & Exports

${markdownTable(
  ["Package", "Version", "Internal Dependencies", "Exports", "Description"],
  packageRows,
)}

## Dependency & Ownership Rules

- **Strict one-way dependency graph**: \`utils\` and \`core\` have no internal dependencies; \`application\` may depend on \`core\` and \`utils\`; \`auth\` and \`account\` may depend on \`core\`. Lower layers never import upper layers.
- **Product neutrality**: UI packages and native renderers never contain product names, brand branches, API clients, permission matrices, routing policies, or authentication session runtimes.
- **Typography tokens**: \`@selfui/core\` exposes \`--font-sans\`, \`--font-mono\`, \`--font-cjk\`, \`--weight-ui\`, \`--weight-label\`, \`--weight-strong\`, and \`--weight-heading\`. Host apps load or override font assets via these tokens.
`);
}

function buildFoundations(version, foundations, tokensContract) {
  const {
    foundationPrinciples,
    foundationTokenGroups,
    foundationLayers,
    foundationDecisions,
    foundationRecipes,
    foundationAccessibility,
    foundationResponsive,
    foundationPlatforms,
  } = foundations;

  const sections = [
    `# SelfUI Design Foundations\n\n> Version: \`${version}\` · Web Foundations: ${SITE_ORIGIN}/#/public/foundations`,
    `## Design Principles\n\n${foundationPrinciples
      .map(
        (item, index) =>
          `### ${index + 1}. ${item.title}\n\n${item.summary}\n\n${item.detail}`,
      )
      .join("\n\n")}`,
    `## Package Layering Decisions\n\n${markdownTable(
      ["Layer", "Package", "Purpose", "When to Use", "Key Capabilities"],
      foundationLayers.map((layer) => [
        layer.title,
        `\`${layer.packageName}\``,
        layer.purpose,
        layer.decision,
        layer.docIds.map((id) => `\`${id}\``).join(", "),
      ]),
    )}`,
    `## Component Selection Rules\n\n${markdownTable(
      ["Need", "Recommended", "Avoid", "Related IDs"],
      foundationDecisions.map((item) => [
        item.need,
        item.use,
        item.avoid,
        item.docIds.map((id) => `\`${id}\``).join(", "),
      ]),
    )}`,
    `## Semantic Tokens (Web & Lab Reference)\n\n${foundationTokenGroups
      .map(
        (group) =>
          `### ${group.title}\n\n${group.description}\n\n${markdownTable(
            ["Token", "Value", "Kind", "Usage"],
            group.tokens.map((token) => [
              `\`${token.name}\``,
              `\`${token.value}\``,
              token.kind,
              token.usage,
            ]),
          )}`,
      )
      .join("\n\n")}`,
    `## Cross-Platform Token Contract (\`native/contracts/tokens.json\`)\n\nContract version: \`${tokensContract.version}\` (source \`${tokensContract.sourceVersion}\`).\n\n${Object.entries(
      tokensContract,
    )
      .filter(([key]) => !["$schema", "version", "sourceVersion"].includes(key))
      .map(
        ([group, values]) =>
          `### \`${group}\`\n\n${markdownTable(
            ["Key", "Value"],
            Object.entries(values).map(([k, v]) => [`\`${k}\``, `\`${v}\``]),
          )}`,
      )
      .join("\n\n")}`,
    `## Canonical Composition Recipes\n\n${foundationRecipes
      .map(
        (recipe) =>
          `### ${recipe.title}\n\n${recipe.description}\n\nRelated capabilities: ${recipe.docIds.map((id) => `\`${id}\``).join(", ")}\n\n${codeFence(recipe.code, "tsx")}`,
      )
      .join("\n\n")}`,
    `## Accessibility Baseline\n\n${foundationAccessibility
      .map((item) => `- **${item.title}**: ${item.description}`)
      .join("\n")}`,
    `## Responsive Baseline\n\n${foundationResponsive
      .map((item) => `- **${item.title}**: ${item.description}`)
      .join("\n")}`,
    `## Multi-Renderer Verification Status\n\n${markdownTable(
      ["Platform", "Toolkit", "Status", "Evidence", "Boundary"],
      foundationPlatforms.map((row) => [
        row.platform,
        row.toolkit,
        `\`${row.status}\``,
        row.evidence,
        row.boundary,
      ]),
    )}`,
  ];

  return normalizeLf(sections.join("\n\n"));
}

function renderComponentDoc(doc, category, docById, collectionForDoc) {
  const collection = collectionForDoc(doc);
  const webUrl = `${SITE_ORIGIN}/#/public/${collection}/${doc.id}`;
  const metaParts = [
    `ID: \`${doc.id}\``,
    `Kind: \`${doc.kind}\``,
    `Package: \`${category.packageName}\``,
    `Docs: ${webUrl}`,
  ];
  if (doc.since) metaParts.push(`Since: \`${doc.since}\``);

  const blocks = [
    `### ${doc.name} (\`${doc.id}\`)`,
    metaParts.join(" · "),
    doc.summary,
    doc.description,
    `#### Import\n\n${codeFence(doc.importStatement, "tsx")}`,
    `#### Usage\n\n${codeFence(doc.usage, "tsx")}`,
  ];

  if (doc.api.length) {
    blocks.push(
      `#### API\n\n${markdownTable(
        ["Prop / Parameter", "Type", "Default", "Required", "Description"],
        doc.api.map((row) => [
          `\`${row.name}\``,
          `\`${row.type}\``,
          row.defaultValue ? `\`${row.defaultValue}\`` : "-",
          row.required ? "Yes" : "No",
          row.description,
        ]),
      )}`,
    );
  }

  if (doc.anatomy?.length) {
    blocks.push(
      `#### Anatomy\n\n${doc.anatomy.map((line) => `- ${line}`).join("\n")}`,
    );
  }

  if (doc.states?.length) {
    blocks.push(
      `#### States\n\n${markdownTable(
        ["State", "Tone", "Description"],
        doc.states.map((state) => [
          state.label,
          state.tone ? `\`${state.tone}\`` : "-",
          state.description,
        ]),
      )}`,
    );
  }

  if (doc.recipes?.length) {
    blocks.push(
      `#### Recipes\n\n${doc.recipes
        .map(
          (recipe) =>
            `**${recipe.title}** — ${recipe.description}\n\n${codeFence(recipe.code, "tsx")}`,
        )
        .join("\n\n")}`,
    );
  }

  if (doc.accessibility?.length) {
    blocks.push(
      `#### Accessibility\n\n${doc.accessibility.map((line) => `- ${line}`).join("\n")}`,
    );
  }

  if (doc.responsive?.length) {
    blocks.push(
      `#### Responsive\n\n${doc.responsive.map((line) => `- ${line}`).join("\n")}`,
    );
  }

  if (doc.tokens?.length) {
    blocks.push(
      `#### Tokens\n\n${doc.tokens.map((token) => `\`${token}\``).join(", ")}`,
    );
  }

  if (doc.nativeParity?.length) {
    blocks.push(
      `#### Native Parity\n\n${markdownTable(
        ["Platform", "Toolkit", "Status", "Note"],
        doc.nativeParity.map((row) => [
          row.platform,
          row.toolkit,
          `\`${row.status}\``,
          row.note,
        ]),
      )}`,
    );
  }

  if (doc.notes.length) {
    blocks.push(
      `#### Notes\n\n${doc.notes.map((line) => `- ${line}`).join("\n")}`,
    );
  }

  if (doc.related?.length) {
    const relatedText = doc.related
      .map((id) => {
        const target = docById.get(id);
        return target ? `${target.name} (\`${id}\`)` : `\`${id}\``;
      })
      .join(", ");
    blocks.push(`#### Related\n\n${relatedText}`);
  }

  return blocks.join("\n\n");
}

function buildCategoryDoc(
  category,
  docs,
  packageManifest,
  docById,
  collectionForDoc,
) {
  const componentCount = docs.filter((doc) => doc.kind === "component").length;
  const toolCount = docs.length - componentCount;
  const exportKeys = Object.keys(packageManifest.exports ?? {}).map((entry) =>
    entry === "."
      ? packageManifest.name
      : `${packageManifest.name}/${entry.replace(/^\.\//, "")}`,
  );

  const extraNotes = [];
  if (category.id === "auth") {
    extraNotes.push(
      "## Build-Time Boot Helper (`@selfui/auth/boot`)\n\n`@selfui/auth/boot` exports `selfuiBoot()` (Vite plugin) and `renderSelfUIBoot()` for self-contained critical HTML/CSS loading screens before JS/CSS download. Host HTML keeps only `<!-- selfui:boot-* -->` markers.",
    );
  }
  if (category.id === "utils") {
    extraNotes.push(
      "## Policy & Adoption Tooling (`@selfui/utils/ui-policy`)\n\n`@selfui/utils/ui-policy` is Node-only development tooling (never imported in browser bundles). It exports `auditUI`, `auditApplicationReuse`, `auditCanonicalComposition`, and `verifyUIInstallation`.",
    );
  }
  if (category.id === "chat") {
    extraNotes.push(
      "## Chat Ownership Boundary\n\nChat components render semantic threads, turns, tool calls, command outputs, file diffs, approvals, voice state, and composers. They do not invoke LLMs, execute shell commands, upload files, or persist conversation history; host applications supply content, callbacks, permissions, and persistence.",
    );
  }

  const indexTable = markdownTable(
    ["Name", "ID", "Kind", "Summary", "Import"],
    docs.map((doc) => [
      doc.name,
      `\`${doc.id}\``,
      `\`${doc.kind}\``,
      doc.summary,
      `\`${doc.importStatement}\``,
    ]),
  );

  const sections = [
    `# ${category.label} (\`${category.packageName}\`)\n\n> Package: \`${packageManifest.name}@${packageManifest.version}\` · Capabilities: ${docs.length} (${componentCount} components, ${toolCount} hooks/utilities) · Exports: ${exportKeys.map((item) => `\`${item}\``).join(", ")}\n\n${category.description}`,
    ...extraNotes,
    `## Capability Index\n\n${indexTable}`,
    `## Capabilities\n\n${docs
      .map((doc) => renderComponentDoc(doc, category, docById, collectionForDoc))
      .join("\n\n")}`,
  ];

  return normalizeLf(sections.join("\n\n"));
}

function buildApplicationsDoc(version, applications, docById) {
  const appSections = applications.map((app) => {
    const featureBlocks = app.features.map((feature) => {
      const previewUrl = `${SITE_ORIGIN}/#/application/${app.id}/${feature.id}`;
      const components = feature.componentIds.map((id) => {
        const doc = docById.get(id);
        return doc ? `${doc.name} (\`${id}\`)` : `\`${id}\``;
      });
      const tools = feature.toolIds.map((id) => {
        const doc = docById.get(id);
        return doc ? `${doc.name} (\`${id}\`)` : `\`${id}\``;
      });
      return [
        `### ${app.name} / ${feature.name}`,
        `Route: ${previewUrl}`,
        feature.summary,
        `**Referenced Components (${components.length})**: ${components.join(", ")}`,
        tools.length
          ? `**Referenced Hooks & Tools (${tools.length})**: ${tools.join(", ")}`
          : `**Referenced Hooks & Tools (0)**: None`,
        `#### Canonical Composition\n\n${codeFence(feature.composition, "tsx")}`,
      ].join("\n\n");
    });
    return `## ${app.name} (\`${app.id}\`)\n\n${app.summary}\n\n${featureBlocks.join("\n\n")}`;
  });

  return normalizeLf(
    `# SelfUI Application Compositions\n\n> Version: \`${version}\` · Web Applications: ${SITE_ORIGIN}/#/application\n\nApplication examples demonstrate how host applications compose public SelfUI capabilities while keeping APIs, authentication runtimes, permissions, routing, and persistence in host code.\n\n${appSections.join("\n\n")}`,
  );
}

function buildNativeDoc(
  version,
  catalogContract,
  webSurfaceContract,
  tokensContract,
  nativeDocMarkdown,
) {
  const collectionRows = Object.entries(catalogContract.collections).map(
    ([name, entries]) => [
      `\`${name}\``,
      String(entries.length),
      entries.map((entry) => `\`SelfUI${entry}\``).join(", "),
    ],
  );
  const composedRows = Object.entries(webSurfaceContract.core?.composed ?? {}).map(
    ([exportName, nativeTarget]) => [
      `\`${exportName}\``,
      `Composed via \`SelfUI${nativeTarget}\``,
    ],
  );
  const platformRows = Object.entries(catalogContract.platforms).map(
    ([platform, status]) => [`\`${platform}\``, `\`${status}\``],
  );

  const summary = [
    `# SelfUI Native Platform Renderers`,
    `> Version: \`${version}\` · Contracts: \`native/contracts/\` (catalog \`v${catalogContract.version}\`, tokens \`v${tokensContract.version}\`)`,
    `## Platform Parity Matrix\n\n${markdownTable(["Platform", "Contract Status"], platformRows)}`,
    `## Shared Capability Catalogue\n\n${markdownTable(["Collection", "Count", "Public Native APIs"], collectionRows)}`,
    `## Web Composed Subcomponents\n\n${markdownTable(["Web Export", "Native Mapping"], composedRows)}`,
    rewriteRepoDocLinks(stripLeadingH1(nativeDocMarkdown)),
  ];

  return normalizeLf(summary.join("\n\n"));
}

function buildLlmsTxt(version, componentDocs, docCategories) {
  const countByCategory = Object.fromEntries(
    docCategories.map((category) => [
      category.id,
      componentDocs.filter((doc) => doc.category === category.id).length,
    ]),
  );

  return normalizeLf(`# SelfUI

> Product-neutral, accessible, multi-renderer UI design system (v${version}) for Web (React DOM) and native platforms (Android Jetpack Compose, Apple SwiftUI, Windows WinUI 3).

- Website: ${SITE_ORIGIN}/
- Full documentation (single file): ${SITE_ORIGIN}/llms-full.txt
- npm registry: ${REGISTRY_URL}
- Dependency graph: \`utils\` and \`core\` are base layers; \`application\` may depend on \`core\` + \`utils\`; \`auth\` and \`account\` may depend on \`core\`.
- Consumer rules: use exact stable versions from the official registry (no \`file:\`, \`link:\`, \`workspace:\`, Git/URL, archive, vendor, or prerelease fallbacks); never copy components or add product-specific branches/runtimes to SelfUI packages.

## Guides

- [Getting Started & Package Architecture](${SITE_ORIGIN}/llms/getting-started.md): Installation from Forgejo npm, stylesheet imports, font tokens, exports table, and layer rules.
- [Design Foundations & Tokens](${SITE_ORIGIN}/llms/foundations.md): Principles, semantic CSS & native contract tokens, component selection matrix, composition recipes, accessibility, and responsive baselines.
- [UI Ownership & Consumer Rules](${SITE_ORIGIN}/llms/ui-ownership.md): Strict library/host boundaries, public style slots, scrolling contracts, and registry integration policy.

## Packages & Capabilities

- [Core Components & Hooks (\`@selfui/core\`)](${SITE_ORIGIN}/llms/packages-core.md): ${countByCategory.core} primitives, forms, overlays, data display, feedback, navigation, and hooks.
- [Application Shell & Workspaces (\`@selfui/application\`)](${SITE_ORIGIN}/llms/packages-application.md): ${countByCategory.application} layout, structured dialog, load-state, record, and resource-browser capabilities.
- [Chat & Agent UI (\`@selfui/application\`)](${SITE_ORIGIN}/llms/packages-chat.md): ${countByCategory.chat} agent conversation, tool call, diff review, approval, voice, and composer capabilities.
- [Authentication UI (\`@selfui/auth\`)](${SITE_ORIGIN}/llms/packages-auth.md): ${countByCategory.auth} presentational sign-in, OIDC settings, and build-time boot helpers (no auth runtime).
- [Account UI (\`@selfui/account\`)](${SITE_ORIGIN}/llms/packages-account.md): ${countByCategory.account} presentational account profile, password, OAuth dialogs, and label helpers.
- [Utilities & Policy Tooling (\`@selfui/utils\`)](${SITE_ORIGIN}/llms/packages-utils.md): ${countByCategory.utils} framework-neutral formatting/validation utilities plus Node-only \`ui-policy\` auditing.

## Applications & Native

- [Application Compositions](${SITE_ORIGIN}/llms/applications.md): Reference JSX compositions for AI-Agent Chat, Authentication, and Account features.
- [Native Platform Renderers](${SITE_ORIGIN}/llms/native.md): Shared \`native/contracts/\` catalogue, Compose/SwiftUI/WinUI 3 ownership, verification status, and build/test commands.

## Optional

- [Full Documentation (Single File)](${SITE_ORIGIN}/llms-full.txt): All SelfUI guides, ${componentDocs.length} capability API references, application recipes, and native contracts combined in one Markdown file.
`);
}

function buildLlmsFullTxt(version, files) {
  const intro = `# SelfUI — Full Documentation\n\n> Version: \`${version}\` · Index: ${SITE_ORIGIN}/llms.txt · Website: ${SITE_ORIGIN}/`;
  const parts = FULL_DOC_ORDER.map((relativePath) =>
    demoteHeadings(files.get(relativePath), 1).trimEnd(),
  );
  return normalizeLf(`${intro}\n\n---\n\n${parts.join("\n\n---\n\n")}`);
}

/**
 * Generate all `llms` documentation files keyed by POSIX workspace-relative path.
 */
export async function generateLlmsFiles(root) {
  const rootManifest = await readJson(path.join(root, "package.json"));
  const version = rootManifest.version;

  const packageManifests = new Map();
  const orderedPackages = [];
  for (const name of PACKAGE_ORDER) {
    const manifest = await readJson(
      path.join(root, "packages", name, "package.json"),
    );
    packageManifests.set(manifest.name, manifest);
    orderedPackages.push(manifest);
  }

  const [
    registries,
    tokensContract,
    catalogContract,
    webSurfaceContract,
    ownershipDoc,
    nativeDoc,
  ] = await Promise.all([
    loadLabRegistries(root),
    readJson(path.join(root, "native/contracts/tokens.json")),
    readJson(path.join(root, "native/contracts/catalog.json")),
    readJson(path.join(root, "native/contracts/web-surface.json")),
    readFile(path.join(root, "docs/ui-ownership.md"), "utf8"),
    readFile(path.join(root, "docs/native.md"), "utf8"),
  ]);

  const {
    componentDocs,
    docCategories,
    docById,
    collectionForDoc,
    foundations,
    applications,
  } = registries;

  const files = new Map();
  files.set(
    "apps/lab/public/llms/getting-started.md",
    buildGettingStarted(version, orderedPackages),
  );
  files.set(
    "apps/lab/public/llms/foundations.md",
    buildFoundations(version, foundations, tokensContract),
  );
  files.set(
    "apps/lab/public/llms/ui-ownership.md",
    normalizeLf(
      `# SelfUI UI Ownership & Consumer Rules\n\n> Version: \`${version}\`\n\n${rewriteRepoDocLinks(stripLeadingH1(ownershipDoc))}`,
    ),
  );

  for (const category of docCategories) {
    const targetPath = CATEGORY_FILES.get(category.id);
    if (!targetPath) {
      throw new Error(`No llms output path configured for category: ${category.id}`);
    }
    const manifest = packageManifests.get(category.packageName);
    if (!manifest) {
      throw new Error(`Missing package manifest for ${category.packageName}`);
    }
    const categoryDocs = componentDocs.filter(
      (doc) => doc.category === category.id,
    );
    files.set(
      targetPath,
      buildCategoryDoc(
        category,
        categoryDocs,
        manifest,
        docById,
        collectionForDoc,
      ),
    );
  }

  files.set(
    "apps/lab/public/llms/applications.md",
    buildApplicationsDoc(version, applications, docById),
  );
  files.set(
    "apps/lab/public/llms/native.md",
    buildNativeDoc(
      version,
      catalogContract,
      webSurfaceContract,
      tokensContract,
      nativeDoc,
    ),
  );

  files.set(
    "apps/lab/public/llms.txt",
    buildLlmsTxt(version, componentDocs, docCategories),
  );
  files.set("apps/lab/public/llms-full.txt", buildLlmsFullTxt(version, files));

  return files;
}

/**
 * Synchronize or check a map of generated files against disk, including
 * detecting or pruning unexpected files inside managed directories.
 */
export async function syncGeneratedFiles(
  root,
  outputs,
  { check = false, managedDirs = ["apps/lab/public/llms"] } = {},
) {
  const errors = [];
  const expectedSet = new Set(outputs.keys());

  for (const [relative, content] of outputs) {
    const target = path.join(root, relative);
    if (check) {
      let current;
      try {
        current = await readFile(target, "utf8");
      } catch {
        errors.push(`missing generated file: ${relative}`);
        continue;
      }
      if (current !== content) {
        errors.push(`stale generated file: ${relative}`);
      }
    } else {
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, content, "utf8");
    }
  }

  for (const dirRelative of managedDirs) {
    const dirFull = path.join(root, dirRelative);
    let entries = [];
    try {
      entries = await readdir(dirFull, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const childRelative = `${dirRelative}/${entry.name}`;
      if (!entry.isFile()) {
        if (check) {
          errors.push(`unexpected non-file entry in managed directory: ${childRelative}`);
        } else {
          await rm(path.join(dirFull, entry.name), {
            recursive: true,
            force: true,
          });
        }
        continue;
      }
      if (!expectedSet.has(childRelative)) {
        if (check) {
          errors.push(`unexpected generated file: ${childRelative}`);
        } else {
          await rm(path.join(dirFull, entry.name));
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    count: outputs.size,
    errors,
  };
}

/**
 * Generate and check/write all SelfUI llms documentation files.
 */
export async function syncLlmsFiles(root, { check = false } = {}) {
  const outputs = await generateLlmsFiles(root);
  return syncGeneratedFiles(root, outputs, { check });
}
