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
const forbiddenLayoutTags = new Set(["html", "body", ...rawControls]);
const layoutCssProperties = new Set([
  "display",
  "position",
  "inset",
  "inset-inline",
  "inset-inline-start",
  "inset-inline-end",
  "inset-block",
  "inset-block-start",
  "inset-block-end",
  "top",
  "right",
  "bottom",
  "left",
  "z-index",
  "grid",
  "grid-template",
  "grid-template-columns",
  "grid-template-rows",
  "grid-template-areas",
  "grid-auto-columns",
  "grid-auto-rows",
  "grid-auto-flow",
  "grid-column",
  "grid-column-start",
  "grid-column-end",
  "grid-row",
  "grid-row-start",
  "grid-row-end",
  "grid-area",
  "flex",
  "flex-direction",
  "flex-wrap",
  "flex-flow",
  "flex-grow",
  "flex-shrink",
  "flex-basis",
  "order",
  "gap",
  "row-gap",
  "column-gap",
  "align-items",
  "align-self",
  "align-content",
  "justify-items",
  "justify-self",
  "justify-content",
  "place-items",
  "place-self",
  "place-content",
  "width",
  "min-width",
  "max-width",
  "height",
  "min-height",
  "max-height",
  "inline-size",
  "min-inline-size",
  "max-inline-size",
  "block-size",
  "min-block-size",
  "max-block-size",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "margin-inline",
  "margin-inline-start",
  "margin-inline-end",
  "margin-block",
  "margin-block-start",
  "margin-block-end",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "padding-inline",
  "padding-inline-start",
  "padding-inline-end",
  "padding-block",
  "padding-block-start",
  "padding-block-end",
  "overflow",
  "overflow-x",
  "overflow-y",
  "overscroll-behavior",
  "overscroll-behavior-x",
  "overscroll-behavior-y",
  "box-sizing",
  "aspect-ratio",
  "container",
  "container-type",
  "container-name",
  "isolation",
  "visibility",
  "pointer-events",
  "text-align",
  "white-space",
  "scroll-margin",
  "scroll-margin-top",
  "scroll-margin-right",
  "scroll-margin-bottom",
  "scroll-margin-left",
  "scroll-padding",
  "scroll-padding-top",
  "scroll-padding-right",
  "scroll-padding-bottom",
  "scroll-padding-left",
]);
const allowedLayoutAtRules = new Set(["media", "container", "supports"]);
const layoutClassPattern = /\.(?:page|layout)-[a-z0-9_-]+/i;
const layoutClassGlobalPattern = /\.((?:page|layout)-[a-z0-9_-]+)/gi;
const forbiddenSlotClassPattern = /\.(?:ui|sf)-[a-z0-9_-]*/i;
const hardcodedColorPattern =
  /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\s*\(/i;

function stripCssComments(text) {
  let out = "";
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < text.length) out += text[++i];
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const close = text.indexOf("*/", i + 2);
      const end = close === -1 ? text.length : close + 2;
      out += text.slice(i, end).replace(/[^\n]/g, " ");
      i = end - 1;
      continue;
    }
    out += ch;
  }
  return out;
}

function maskStrings(text) {
  let out = "";
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\" && i + 1 < text.length) {
        out += "  ";
        i++;
      } else if (ch === quote) {
        out += " ";
        quote = "";
      } else {
        out += ch === "\n" ? "\n" : " ";
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += " ";
      continue;
    }
    out += ch;
  }
  return out;
}

function maskStringsAndAttributes(selector) {
  let out = "";
  let quote = "";
  let bracketDepth = 0;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (quote) {
      if (ch === "\\" && i + 1 < selector.length) {
        out += "  ";
        i++;
      } else if (ch === quote) {
        out += " ";
        quote = "";
      } else {
        out += ch === "\n" ? "\n" : " ";
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += " ";
      continue;
    }
    if (ch === "[") {
      bracketDepth++;
      out += " ";
      continue;
    }
    if (ch === "]" && bracketDepth > 0) {
      bracketDepth--;
      out += " ";
      continue;
    }
    out += bracketDepth > 0 && ch !== "\n" ? " " : ch;
  }
  return out;
}

function splitSelectorList(header) {
  const parts = [];
  let start = 0;
  let quote = "";
  let parenDepth = 0;
  let bracketDepth = 0;
  for (let i = 0; i < header.length; i++) {
    const ch = header[i];
    if (quote) {
      if (ch === "\\" && i + 1 < header.length) i++;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") parenDepth++;
    else if (ch === ")" && parenDepth > 0) parenDepth--;
    else if (ch === "[") bracketDepth++;
    else if (ch === "]" && bracketDepth > 0) bracketDepth--;
    else if (ch === "," && parenDepth === 0 && bracketDepth === 0) {
      parts.push(header.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(header.slice(start));
  return parts;
}

function findMatchingBrace(text, openIndex, end) {
  let depth = 0;
  let quote = "";
  for (let i = openIndex; i < end; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\" && i + 1 < end) i++;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return end;
}

/** Validates consumer src/layout.css and returns declared valid .page-* / .layout-* classes. */
export function auditLayoutCss(file, text, report) {
  const stripped = stripCssComments(text);
  const declaredClasses = new Set();
  const lineAt = (offset) => {
    let line = 1;
    for (let i = 0; i < offset && i < stripped.length; i++)
      if (stripped[i] === "\n") line++;
    return line;
  };
  const firstNonWhitespace = (from, to) => {
    let i = from;
    while (i < to && /\s/.test(stripped[i])) i++;
    return i;
  };
  const checkAtRule = (statement, offset) => {
    const match = statement.match(/^@([a-zA-Z0-9_-]+)/);
    const name = match ? match[1] : "";
    report(
      file,
      lineAt(offset),
      "layout-css-forbidden-at-rule",
      `At-rule @${name || "unknown"} is not allowed in src/layout.css.`,
    );
  };
  const validateSelectorList = (header, offset) => {
    for (const rawSelector of splitSelectorList(header)) {
      const selector = rawSelector.trim();
      if (!selector) {
        report(
          file,
          lineAt(offset),
          "layout-css-forbidden-selector",
          "Empty selector is not allowed in src/layout.css.",
        );
        continue;
      }
      const cleaned = maskStringsAndAttributes(selector);
      let valid = true;
      if (!layoutClassPattern.test(cleaned)) {
        valid = false;
        report(
          file,
          lineAt(offset),
          "layout-css-forbidden-selector",
          `Selector "${selector}" must include a .page-* or .layout-* class.`,
        );
      }
      if (
        forbiddenSlotClassPattern.test(cleaned) ||
        /:root(?![a-z0-9_-])/i.test(cleaned) ||
        cleaned.includes("*")
      ) {
        valid = false;
        report(
          file,
          lineAt(offset),
          "layout-css-forbidden-selector",
          `Selector "${selector}" targets a forbidden skin, root, or universal selector.`,
        );
      } else {
        for (const match of cleaned.matchAll(
          /(?:^|[\s>+~,(|])([a-zA-Z][a-zA-Z0-9_-]*)(?=$|[\s>+~,):.|[#])/g,
        )) {
          if (forbiddenLayoutTags.has(match[1].toLowerCase())) {
            valid = false;
            report(
              file,
              lineAt(offset),
              "layout-css-forbidden-selector",
              `Selector "${selector}" targets forbidden tag <${match[1].toLowerCase()}>.`,
            );
            break;
          }
        }
      }
      if (valid) {
        for (const match of cleaned.matchAll(layoutClassGlobalPattern))
          declaredClasses.add(match[1]);
      }
    }
  };
  const validateDeclaration = (declaration, offset) => {
    const trimmed = declaration.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("@")) {
      checkAtRule(trimmed, offset);
      return;
    }
    const colon = trimmed.indexOf(":");
    if (colon === -1) return;
    const rawProp = trimmed.slice(0, colon).trim();
    const value = trimmed.slice(colon + 1).trim();
    const unquotedValue = maskStrings(value);
    if (/!\s*important\b/i.test(unquotedValue))
      report(
        file,
        lineAt(offset),
        "layout-css-important",
        `!important is forbidden on ${rawProp} in src/layout.css.`,
      );
    if (
      !rawProp.startsWith("--layout-") &&
      !layoutCssProperties.has(rawProp.toLowerCase())
    )
      report(
        file,
        lineAt(offset),
        "layout-css-forbidden-property",
        `Property "${rawProp}" is not allowed in src/layout.css; use structural layout properties or --layout-* variables.`,
      );
    if (hardcodedColorPattern.test(unquotedValue))
      report(
        file,
        lineAt(offset),
        "layout-css-hardcoded-color",
        `Hardcoded color literal is forbidden on ${rawProp} in src/layout.css.`,
      );
  };
  const parseBlock = (start, end, mode) => {
    let i = start;
    while (i < end) {
      i = firstNonWhitespace(i, end);
      if (i >= end) break;
      if (stripped[i] === ";" || stripped[i] === "}") {
        i++;
        continue;
      }
      const stmtStart = i;
      let quote = "";
      let parenDepth = 0;
      let bracketDepth = 0;
      let found = "";
      while (i < end) {
        const ch = stripped[i];
        if (quote) {
          if (ch === "\\" && i + 1 < end) i++;
          else if (ch === quote) quote = "";
          i++;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          i++;
          continue;
        }
        if (ch === "(") parenDepth++;
        else if (ch === ")" && parenDepth > 0) parenDepth--;
        else if (ch === "[") bracketDepth++;
        else if (ch === "]" && bracketDepth > 0) bracketDepth--;
        else if (parenDepth === 0 && bracketDepth === 0) {
          if (ch === "{") {
            found = "{";
            break;
          }
          if (ch === ";") {
            found = ";";
            break;
          }
        }
        i++;
      }
      const header = stripped.slice(stmtStart, i).trim();
      if (found === ";") {
        if (header.startsWith("@")) checkAtRule(header, stmtStart);
        else if (mode === "declarations")
          validateDeclaration(header, stmtStart);
        i++;
      } else if (found === "{") {
        const closeIndex = findMatchingBrace(stripped, i, end);
        if (header.startsWith("@")) {
          const match = header.match(/^@([a-zA-Z0-9_-]+)/);
          const atName = match ? match[1].toLowerCase() : "";
          if (allowedLayoutAtRules.has(atName))
            parseBlock(i + 1, closeIndex, "rules");
          else checkAtRule(header, stmtStart);
        } else {
          validateSelectorList(header, stmtStart);
          parseBlock(i + 1, closeIndex, "declarations");
        }
        i = closeIndex + 1;
      } else if (header) {
        if (header.startsWith("@")) checkAtRule(header, stmtStart);
        else if (mode === "declarations")
          validateDeclaration(header, stmtStart);
      }
    }
  };
  parseBlock(0, stripped.length, "rules");
  return declaredClasses;
}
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
  const cssFiles = files.filter((file) => file.endsWith(".css"));
  const codeFiles = files.filter((file) => !file.endsWith(".css"));
  for (const file of cssFiles) {
    const text = fs.readFileSync(file, "utf8");
    const relativeCss = path
      .relative(path.join(root, "src"), file)
      .replaceAll("\\", "/");
    if (relativeCss === "styles.css") {
      // Entrypoints can only compose approved library styles, optional layout.css/devtools.css, project styles under src/styles/, and scan layout utilities.
      const rest = text
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(
          /@import\s+["'](?:tailwindcss|@selfui\/(?:core|application|auth|account)\/styles\.css)["'](?:\s+source\(none\))?\s*;/g,
          "",
        )
        .replace(
          /@import\s+["'](?:\.\/layout\.css|@selfui\/core\/devtools\.css)["']\s*;/g,
          "",
        )
        .replace(
          /@import\s+["']\.\/styles\/[a-zA-Z0-9_./-]+\.css["']\s*;/g,
          "",
        )
        .replace(/@source\s+["']\.["']\s*;/g, "")
        .trim();
      if (rest)
        report(
          file,
          1,
          "private-stylesheet",
          "Only imports are allowed in src/styles.css; place project-specific styles under src/styles/**/*.css.",
        );
    } else if (relativeCss === "layout.css") {
      for (const className of auditLayoutCss(file, text, report))
        sharedClasses.add(className);
    } else if (relativeCss.startsWith("styles/") && relativeCss.endsWith(".css")) {
      const stripped = stripCssComments(text);
      for (const match of stripped.matchAll(
        /@import\s+(?:url\(\s*)?["']([^"']+)["']/gi,
      )) {
        const target = match[1].trim();
        if (
          /^(?:https?:)?\/\//i.test(target) ||
          /^(?:antd|naive-ui|element-plus|@mui\/|@chakra-ui\/|@mantine\/|@fluentui\/)/i.test(
            target,
          )
        ) {
          report(
            file,
            stripped.slice(0, match.index ?? 0).split("\n").length,
            "private-stylesheet",
            `External or competing UI library import "${target}" is forbidden in src/styles/.`,
          );
        }
      }
      for (const match of stripped.matchAll(/\.([a-zA-Z_][\w-]*)/g))
        sharedClasses.add(match[1]);
    } else {
      report(
        file,
        1,
        "private-stylesheet",
        "Only src/styles.css, optional src/layout.css, and centralized project styles under src/styles/**/*.css are allowed.",
      );
    }
  }
  for (const file of codeFiles) {
    const text = fs.readFileSync(file, "utf8");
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
