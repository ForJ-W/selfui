import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const allowedLayout =
  /^(?:(?:max-|min-)?(?:sm|md|lg|xl):)*(?:!?-?(?:m[trblxyse]?|p[trblxyse]?|gap(?:-[xy])?|space-[xy])-(?:\d+(?:\.\d+)?|px|auto)|(?:min-|max-)?[wh]-(?:\d+(?:\.\d+)?|full|screen|none|0|auto|fit|dvh)|(?:flex|grid|block|inline|inline-flex|inline-block|hidden|contents|sr-only)|flex-(?:1|auto|none|col|row|wrap|nowrap)|grid-cols-\d+|col-span-(?:\d+|full)|(?:items|justify|self|content|place-items)-(?:start|end|center|between|stretch)|(?:grow|shrink)(?:-0)?|(?:overflow|overflow-x|overflow-y)-(?:hidden|auto)|truncate|break-(?:all|words)|whitespace-(?:normal|nowrap|pre-wrap)|text-(?:left|center|right|xs|sm|base|lg)|font-(?:mono|medium|semibold)|max-w-(?:xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|prose)|justify-self-(?:start|end|center|stretch)|size-\d+|relative|absolute|inset-0)$/;
const rawControls = new Set([
  "button",
  "input",
  "textarea",
  "select",
  "table",
  "thead",
  "tbody",
  "tr",
  "td",
  "th",
  "dialog",
  "progress",
  "meter",
  "details",
  "summary",
  "svg",
  "iframe",
]);
const testFile =
  /(?:\.test\.|\.spec\.|(?:^|[/\\])(?:__tests__|test-utils|fixtures)(?:[/\\]|\.)|test-setup|setupTests)/;
const walk = (dir) =>
  !fs.existsSync(dir)
    ? []
    : fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(file) : [file];
      });

/** Enforces implementation ownership, not a product-specific allowlist or baseline. */
export function auditUI(root, { typescript, includeSource } = {}) {
  const require = createRequire(path.join(root, "package.json"));
  const ts = typescript ?? require("typescript-parser");
  const errors = [];
  const report = (file, line, rule, message) =>
    errors.push({
      file: path.relative(root, file).replaceAll("\\", "/"),
      line,
      rule,
      message,
    });
  const sharedClasses = new Set();
  for (const name of ["core", "application", "auth", "account"]) {
    let entry;
    try {
      entry = require.resolve(`@selfui/${name}`);
    } catch {
      continue;
    }
    for (const file of walk(path.dirname(entry)).filter((file) =>
      file.endsWith(".css"),
    )) {
      for (const match of fs
        .readFileSync(file, "utf8")
        .matchAll(/\.([a-zA-Z_][\w-]*)/g))
        sharedClasses.add(match[1]);
    }
  }
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  );
  for (const name of Object.keys({
    ...pkg.dependencies,
    ...pkg.devDependencies,
  })) {
    if (
      /^(?:@radix-ui\/|@headlessui\/|@mui\/|@chakra-ui\/|antd$|element-plus$|shadcn|@mantine\/|@fluentui\/)/.test(
        name,
      )
    )
      report(
        path.join(root, "package.json"),
        1,
        "private-ui-library",
        `Import controls from SelfUI, not ${name}`,
      );
  }
  const included = (file) =>
    !includeSource ||
    includeSource(path.relative(root, file).replaceAll("\\", "/"));
  const files = walk(path.join(root, "src")).filter(
    (file) => !testFile.test(file) && included(file),
  );
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    if (file.endsWith(".css")) {
      // Entrypoints can only compose approved library styles and scan layout utilities.
      const rest = text
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(
          /@import\s+["'](?:tailwindcss|@selfui\/(?:core|application|auth|account)\/styles\.css)["'](?:\s+source\(none\))?\s*;/g,
          "",
        )
        .replace(/@source\s+["']\.["']\s*;/g, "")
        .trim();
      if (path.relative(path.join(root, "src"), file) !== "styles.css" || rest)
        report(
          file,
          1,
          "private-stylesheet",
          "Only the src/styles.css import entry is allowed; implement all CSS in SelfUI.",
        );
      continue;
    }
    if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
      file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const line = (node) =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    const strings = (node) => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
        return [node.text];
      const result = [];
      ts.forEachChild(node, (child) => {
        result.push(...strings(child));
      });
      return result;
    };
    const classStrings = (node) => {
      if (ts.isJsxExpression(node))
        return node.expression ? classStrings(node.expression) : [];
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
        return [node.text];
      if (ts.isConditionalExpression(node))
        return [
          ...classStrings(node.whenTrue),
          ...classStrings(node.whenFalse),
        ];
      if (ts.isParenthesizedExpression(node))
        return classStrings(node.expression);
      if (ts.isBinaryExpression(node)) {
        if (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)
          return classStrings(node.right);
        if (
          [
            ts.SyntaxKind.PlusToken,
            ts.SyntaxKind.BarBarToken,
            ts.SyntaxKind.QuestionQuestionToken,
          ].includes(node.operatorToken.kind)
        )
          return [...classStrings(node.left), ...classStrings(node.right)];
      }
      if (
        node.kind === ts.SyntaxKind.FalseKeyword ||
        node.kind === ts.SyntaxKind.NullKeyword ||
        (ts.isIdentifier(node) && node.text === "undefined")
      )
        return [];
      report(
        file,
        line(node),
        "dynamic-class",
        "Class names must be explicit shared slots or layout utilities, not opaque computed skins.",
      );
      return [];
    };
    const visit = (node) => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        if (rawControls.has(tag))
          report(
            file,
            line(node),
            "native-widget",
            `<${tag}> must be implemented by SelfUI.`,
          );
        for (const attr of node.attributes.properties) {
          if (!ts.isJsxAttribute(attr)) continue;
          const name = attr.name.getText(source);
          if (name === "style")
            report(
              file,
              line(attr),
              "inline-skin",
              "Inline styling belongs in SelfUI.",
            );
          if (name === "className" && attr.initializer) {
            for (const value of classStrings(attr.initializer))
              for (const token of value.trim().split(/\s+/).filter(Boolean)) {
                if (
                  token.includes("!") ||
                  token.includes("[&") ||
                  (!sharedClasses.has(token) && !allowedLayout.test(token))
                )
                  report(
                    file,
                    line(attr),
                    "private-class",
                    `Undeclared or skin override class: ${token}`,
                  );
              }
          }
          if (
            name === "role" &&
            attr.initializer &&
            strings(attr.initializer).some((role) =>
              /^(?:tab|tablist|tabpanel|switch|checkbox|listbox|option|slider|menu|menuitem|dialog)$/.test(
                role,
              ),
            )
          )
            report(
              file,
              line(attr),
              "private-widget-role",
              "Composite widget semantics and behavior belong in SelfUI.",
            );
        }
      }
      if (
        ts.isCallExpression(node) &&
        node.expression.getText(source) === "document.createElement" &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0]) &&
        (rawControls.has(node.arguments[0].text) ||
          node.arguments[0].text === "a")
      )
        report(
          file,
          line(node),
          "private-dom-widget",
          "Programmatic UI controls/download links belong in SelfUI.",
        );
      if (
        ts.isCallExpression(node) &&
        /^(?:navigator\.clipboard\.writeText|URL\.createObjectURL)$/.test(
          node.expression.getText(source),
        )
      )
        report(
          file,
          line(node),
          "private-ui-behavior",
          "Use the shared clipboard/download controls.",
        );
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  const entry = path.join(root, "index.html");
  if (included(entry) && fs.existsSync(entry)) {
    const html = fs.readFileSync(entry, "utf8");
    for (const marker of ["boot-styles", "boot-screen", "boot-noscript"]) {
      if (html.split(`<!-- selfui:${marker} -->`).length !== 2)
        report(
          entry,
          1,
          "private-bootstrap",
          "Use the SelfUI boot plugin markers, not a private static loading screen.",
        );
    }
    if (/<(?:style|button|input|textarea|select|details|dialog)\b/i.test(html))
      report(
        entry,
        1,
        "private-entry-ui",
        "Implement entrypoint controls and CSS in SelfUI.",
      );
    const config = path.join(root, "vite.config.ts");
    if (
      !fs.existsSync(config) ||
      !fs.readFileSync(config, "utf8").includes("selfuiBoot()")
    )
      report(
        entry,
        1,
        "missing-shared-bootstrap",
        "The build must apply selfuiBoot().",
      );
  }
  return errors;
}

/** Application feature modules must compose public runtime exports instead of forking UI. */
export function auditApplicationReuse(
  root,
  { typescript, sourceRoot = "src", includeSource } = {},
) {
  const require = createRequire(path.join(root, "package.json"));
  const ts = typescript ?? require("typescript-parser");
  const sourceDirectory = path.resolve(root, sourceRoot);
  const packagesDirectory = path.resolve(root, "packages");
  const errors = [];
  const report = (file, line, rule, message) =>
    errors.push({
      file: path.relative(root, file).replaceAll("\\", "/"),
      line,
      rule,
      message,
    });
  const included = (file) =>
    !includeSource ||
    includeSource(path.relative(root, file).replaceAll("\\", "/"));
  const inside = (parent, candidate) => {
    const relative = path.relative(parent, candidate);
    return (
      relative === "" ||
      (relative !== ".." &&
        !relative.startsWith(`..${path.sep}`) &&
        !path.isAbsolute(relative))
    );
  };
  const inspectModule = (file, line, specifier, hasRuntimeBinding) => {
    const normalized = specifier.replaceAll("\\", "/").split("?")[0];
    if (!normalized.startsWith("@selfui/")) {
      if (
        inside(packagesDirectory, path.resolve(path.dirname(file), normalized))
      )
        report(
          file,
          line,
          "package-internal-import",
          "Application code must import @selfui public package entries, not workspace package source.",
        );
      return false;
    }
    if (/^@selfui\/[^/]+\/(?:src|dist)(?:\/|$)/.test(normalized))
      report(
        file,
        line,
        "package-internal-import",
        "Application code must import a public @selfui package entry, not source or build internals.",
      );
    return hasRuntimeBinding && !/\.css$/i.test(normalized);
  };
  const files = walk(sourceDirectory).filter(
    (file) =>
      /\.[cm]?[jt]sx?$/.test(file) && !testFile.test(file) && included(file),
  );
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const line = (node) =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    let jsxLine = 0;
    let hasPublicRuntimeImport = false;
    const inspect = (node, specifier, runtime) => {
      if (inspectModule(file, line(node), specifier, runtime))
        hasPublicRuntimeImport = true;
    };
    const importHasRuntimeBindings = (node) => {
      const clause = node.importClause;
      if (!clause) return true;
      if (clause.isTypeOnly) return false;
      if (clause.name) return true;
      const bindings = clause.namedBindings;
      if (!bindings) return false;
      if (ts.isNamespaceImport(bindings)) return true;
      return bindings.elements.some((element) => !element.isTypeOnly);
    };
    const visit = (node) => {
      if (
        !jsxLine &&
        (ts.isJsxElement(node) ||
          ts.isJsxSelfClosingElement(node) ||
          ts.isJsxFragment(node))
      )
        jsxLine = line(node);
      if (
        ts.isImportDeclaration(node) &&
        ts.isStringLiteral(node.moduleSpecifier)
      )
        inspect(
          node,
          node.moduleSpecifier.text,
          importHasRuntimeBindings(node),
        );
      if (
        ts.isExportDeclaration(node) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      )
        inspect(node, node.moduleSpecifier.text, !node.isTypeOnly);
      if (
        ts.isCallExpression(node) &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0]) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          node.expression.getText(source) === "require")
      )
        inspect(node, node.arguments[0].text, true);
      ts.forEachChild(node, visit);
    };
    visit(source);
    if (jsxLine && !hasPublicRuntimeImport)
      report(
        file,
        jsxLine,
        "application-public-import",
        "Application JSX must compose a runtime @selfui/* component, hook, or utility; local-only UI implementations are forbidden.",
      );
  }
  return errors;
}

/** Known higher-level application components have no host-side shell replacement. */
const canonicalApplicationContracts = {
  ChatConversationSidebar: {
    actionHook: "useChatConversationActions",
    replaces: ["ChatHistorySidebar", "ChatSessionNavigation"],
  },
};

/**
 * Enforces public canonical composition where a higher-level application
 * component already owns the shell. This is deliberately a contract registry:
 * Scoring local page shapes is ambiguous, while known bypasses are actionable.
 */
export function auditCanonicalComposition(
  root,
  { typescript, sourceRoot = "src", includeSource } = {},
) {
  const require = createRequire(path.join(root, "package.json"));
  const ts = typescript ?? require("typescript-parser");
  const sourceDirectory = path.resolve(root, sourceRoot);
  const errors = [];
  const report = (file, line, rule, message) =>
    errors.push({
      file: path.relative(root, file).replaceAll("\\", "/"),
      line,
      rule,
      message,
    });
  const included = (file) =>
    !includeSource ||
    includeSource(path.relative(root, file).replaceAll("\\", "/"));
  const files = walk(sourceDirectory).filter(
    (file) =>
      /\.[cm]?[jt]sx?$/.test(file) && !testFile.test(file) && included(file),
  );
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const line = (node) =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    const applicationImports = new Map();
    for (const statement of source.statements) {
      if (
        !ts.isImportDeclaration(statement) ||
        !ts.isStringLiteral(statement.moduleSpecifier) ||
        statement.moduleSpecifier.text !== "@selfui/application" ||
        !statement.importClause ||
        statement.importClause.isTypeOnly
      )
        continue;
      const bindings = statement.importClause.namedBindings;
      if (!bindings || !ts.isNamedImports(bindings)) continue;
      for (const element of bindings.elements) {
        if (element.isTypeOnly) continue;
        applicationImports.set(element.name.text, {
          imported: element.propertyName?.text ?? element.name.text,
          line: line(element),
        });
      }
    }
    const imported = (name) =>
      [...applicationImports.entries()].find(
        ([, value]) => value.imported === name,
      );
    for (const [local, value] of applicationImports) {
      for (const [canonical, contract] of Object.entries(
        canonicalApplicationContracts,
      ))
        if (contract.replaces.includes(value.imported))
          report(
            file,
            value.line,
            "canonical-component-required",
            `${local} is a low-level shell; compose the canonical ${canonical} component instead.`,
          );
    }
    for (const [canonical, contract] of Object.entries(
      canonicalApplicationContracts,
    )) {
      const component = imported(canonical);
      if (!component) continue;
      const hook = imported(contract.actionHook);
      if (!hook) {
        report(
          file,
          component.line,
          "canonical-actions-required",
          `${canonical} requires the public ${contract.actionHook} hook; do not hand-build row actions or dialogs.`,
        );
        continue;
      }
      const hookBindings = new Set();
      let componentUsed = false;
      let actionsWired = false;
      let dialogsMounted = false;
      const visit = (node) => {
        if (
          ts.isVariableDeclaration(node) &&
          ts.isIdentifier(node.name) &&
          node.initializer &&
          ts.isCallExpression(node.initializer) &&
          ts.isIdentifier(node.initializer.expression) &&
          node.initializer.expression.text === hook[0]
        )
          hookBindings.add(node.name.text);
        const tag =
          ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)
            ? node.tagName
            : undefined;
        if (tag && ts.isIdentifier(tag) && tag.text === component[0]) {
          componentUsed = true;
          const actions = node.attributes.properties.find(
            (property) =>
              ts.isJsxAttribute(property) &&
              ts.isIdentifier(property.name) &&
              property.name.text === "actions",
          );
          const value =
            actions && ts.isJsxAttribute(actions) && actions.initializer
              ? ts.isJsxExpression(actions.initializer)
                ? actions.initializer.expression
                : undefined
              : undefined;
          if (value && ts.isIdentifier(value) && hookBindings.has(value.text))
            actionsWired = true;
        }
        if (
          ts.isPropertyAccessExpression(node) &&
          node.name.text === "dialogs" &&
          ts.isIdentifier(node.expression) &&
          hookBindings.has(node.expression.text)
        )
          dialogsMounted = true;
        ts.forEachChild(node, visit);
      };
      visit(source);
      if (!hookBindings.size)
        report(
          file,
          hook.line,
          "canonical-actions-required",
          `${contract.actionHook} must be called and its result passed to ${canonical}.`,
        );
      else if (!componentUsed || !actionsWired)
        report(
          file,
          component.line,
          "canonical-actions-wiring",
          `Pass the ${contract.actionHook} result through the canonical ${canonical} actions prop.`,
        );
      if (hookBindings.size && !dialogsMounted)
        report(
          file,
          hook.line,
          "canonical-dialogs-required",
          `Render the ${contract.actionHook} result's dialogs beside the canonical sidebar so deletion and rename confirmations remain available.`,
        );
    }
  }
  return errors;
}

/** Consumers install one stable published release; no local source or archive fallback. */
export function verifyUIInstallation(root) {
  const errors = [];
  const fail = (message) => errors.push(message);
  const read = (file) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
    } catch {
      fail(`${file}: missing or invalid JSON`);
      return {};
    }
  };
  const pkg = read("package.json");
  const lock = read("package-lock.json");
  const release = read("selfui-release.json");
  const registry = "https://for.shenmo.club/api/packages/pub/npm/";
  const stableVersion = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
  const packages = release.packages ?? {};
  if (release.source !== "npm-registry" || release.registry !== registry)
    fail(
      "SelfUI must come from the official npm registry, never local sources or archives",
    );
  if (!stableVersion.test(release.version ?? ""))
    fail(
      "SelfUI requires one exact stable published version, not a dev prerelease",
    );
  if (fs.existsSync(path.join(root, "vendor/selfui")))
    fail("Do not restore vendor/selfui archives");
  const names = Object.keys(pkg.dependencies ?? {})
    .filter((name) => name.startsWith("@selfui/"))
    .sort();
  if (
    !names.length ||
    JSON.stringify(names) !== JSON.stringify(Object.keys(packages).sort())
  )
    fail("SelfUI dependency/manifest mismatch");
  for (const section of [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
    "peerDependencies",
  ])
    for (const [name, spec] of Object.entries(pkg[section] ?? {}))
      if (name.startsWith("@selfui/") && spec !== release.version)
        fail(
          `${name}: expected exact stable registry version; file/link/workspace/git/archive/range dependencies are forbidden`,
        );
  const commits = new Set();
  for (const name of names) {
    const metadata = packages[name];
    if (!metadata) {
      fail(`${name}: missing published provenance`);
      continue;
    }
    if (
      metadata.version !== release.version ||
      !/^[a-f0-9]{40}$/.test(metadata.gitHead ?? "")
    )
      fail(`${name}: expected matching published version and gitHead`);
    else commits.add(metadata.gitHead);
    if ("workspace" in metadata || "files" in metadata)
      fail(`${name}: local workspace snapshots are forbidden`);
    if (!/^sha512-[A-Za-z0-9+/]{86}==$/.test(metadata.integrity ?? ""))
      fail(`${name}: missing published sha512 integrity`);
    if (
      typeof metadata.tarball !== "string" ||
      !metadata.tarball.startsWith(registry)
    )
      fail(`${name}: expected official registry tarball`);
    const entry = lock.packages?.[`node_modules/${name}`];
    if (
      lock.packages?.[""]?.dependencies?.[name] !== release.version ||
      entry?.version !== release.version ||
      entry?.link ||
      entry?.integrity !== metadata.integrity ||
      (entry?.resolved !== undefined && entry.resolved !== metadata.tarball)
    )
      fail(
        `${name}: lock must match the exact registry release and integrity, with no local links`,
      );
    const installedRoot = path.join(root, "node_modules", name);
    try {
      if (fs.lstatSync(installedRoot).isSymbolicLink())
        fail(`${name}: installed local links are forbidden`);
      const installed = read(`node_modules/${name}/package.json`);
      if (installed.name !== name || installed.version !== release.version)
        fail(`${name}: installed package name/version differs`);
    } catch {
      fail(`${name}: published package is not installed`);
    }
  }
  if (commits.size > 1) fail("SelfUI packages must share one release gitHead");
  for (const [file, entry] of Object.entries(lock.packages ?? {})) {
    const match = file.match(/(?:^|\/)node_modules\/(@selfui\/[^/]+)$/);
    if (!match) {
      if (entry.name?.startsWith("@selfui/"))
        fail(`${file}: local workspace lock entries are forbidden`);
      continue;
    }
    const metadata = packages[match[1]];
    if (
      !metadata ||
      entry.link ||
      entry.version !== release.version ||
      entry.integrity !== metadata.integrity ||
      (entry.resolved !== undefined && entry.resolved !== metadata.tarball)
    )
      fail(`${file}: mixed or non-registry SelfUI dependency`);
  }
  return errors;
}

export function checkUI(root) {
  const errors = [...auditUI(root), ...auditCanonicalComposition(root)];
  for (const error of errors)
    console.error(
      `${error.file}:${error.line} [${error.rule}] ${error.message}`,
    );
  const installation = verifyUIInstallation(root);
  for (const message of installation)
    console.error(`[selfui-installation] ${message}`);
  if (errors.length || installation.length) process.exitCode = 1;
  else console.log("SelfUI ownership and dependency source verified");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
)
  checkUI(path.resolve(process.argv[2] || process.cwd()));
