import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { classifySurface, publicSurface } from "./public-surface.mjs";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const readJson = async (relative) =>
  JSON.parse(await readFile(path.join(root, relative), "utf8"));
const existsText = async (relative) =>
  readFile(path.join(root, relative), "utf8");

const tokens = await readJson("native/contracts/tokens.json");
const contracts = await readJson("native/contracts/components.json");
const rootPackage = await readJson("package.json");
const fixtures = await readJson("native/contracts/fixtures.json");
const catalog = await readJson("native/contracts/catalog.json");
const errors = [];

if (tokens.version !== contracts.version) {
  errors.push("token and component contract versions differ");
}
if (catalog.version !== tokens.version) {
  errors.push("native catalogue version differs from the token contract");
}
if (tokens.sourceVersion !== rootPackage.version) {
  errors.push(`native source version ${tokens.sourceVersion} differs from workspace ${rootPackage.version}`);
}

const androidBuild = await existsText("native/android/selfui/build.gradle.kts");
const androidVersion = androidBuild.match(/\nversion\s*=\s*"([^"]+)"/)?.[1];
if (androidVersion !== rootPackage.version) {
  errors.push(
    `native Android artifact version ${androidVersion ?? "missing"} differs from workspace ${rootPackage.version}`,
  );
}

const windowsProject = await existsText("native/windows/src/SelfUI.WinUI/SelfUI.WinUI.csproj");
const windowsVersion = windowsProject.match(/<Version>([^<]+)<\/Version>/)?.[1];
if (windowsVersion !== rootPackage.version) {
  errors.push(
    `native Windows artifact version ${windowsVersion ?? "missing"} differs from workspace ${rootPackage.version}`,
  );
}

const colorGroups = ["colors", "darkColors", "agentLightColors", "agentDarkColors"];
for (const group of colorGroups) {
  for (const [name, value] of Object.entries(tokens[group] ?? {})) {
    if (!/^#[0-9a-f]{6}$/i.test(value)) errors.push(`invalid color token ${group}.${name}: ${value}`);
  }
}
for (const [group, values] of Object.entries(tokens)) {
  if (group.startsWith("$") || ["version", "sourceVersion", ...colorGroups].includes(group)) continue;
  for (const [name, value] of Object.entries(values)) {
    if (typeof value !== "number" || value < 0) {
      errors.push(`invalid numeric token ${group}.${name}: ${value}`);
    }
  }
}

const css = await existsText("packages/core/src/styles.css");
const rootBlock = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? "";
const cssVariables = new Map();
for (const match of rootBlock.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
  cssVariables.set(match[1], match[2].trim());
}
const colorPairs = {
  canvas: "canvas",
  surface: "surface",
  surfaceSoft: "surface-soft",
  ink: "ink",
  muted: "muted",
  line: "line",
  lineStrong: "line-strong",
  accent: "accent",
  accentHover: "accent-hover",
  accentSoft: "accent-soft",
  accentInk: "accent-ink",
  onAccent: "on-accent",
  success: "success",
  successSoft: "success-soft",
  danger: "danger",
  dangerSoft: "danger-soft",
  warning: "warning",
  warningSoft: "warning-soft",
};
const normalizeHex = (value) => {
  if (!value) return value;
  const lower = value.toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(lower)) {
    return `#${lower[1]}${lower[1]}${lower[2]}${lower[2]}${lower[3]}${lower[3]}`;
  }
  return lower;
};
for (const [tokenName, cssName] of Object.entries(colorPairs)) {
  const cssValue = normalizeHex(cssVariables.get(cssName));
  if (cssValue !== normalizeHex(tokens.colors[tokenName])) {
    errors.push(
      `web color token --${cssName} (${cssValue ?? "missing"}) differs from ${tokens.colors[tokenName]}`,
    );
  }
}
const darkRootBlock = css.match(/:root\[data-mode="dark"\]\s*\{([\s\S]*?)\}/)?.[1] ?? "";
const darkCssVariables = new Map();
for (const match of darkRootBlock.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
  darkCssVariables.set(match[1], match[2].trim());
}
for (const [tokenName, cssName] of Object.entries(colorPairs)) {
  const cssValue = normalizeHex(darkCssVariables.get(cssName));
  if (cssValue !== normalizeHex(tokens.darkColors?.[tokenName])) {
    errors.push(
      `web dark color token --${cssName} (${cssValue ?? "missing"}) differs from ${tokens.darkColors?.[tokenName]}`,
    );
  }
}
const agentCss = await existsText("packages/application/src/chat-agent.css");
const agentSidebarCss = await existsText("packages/application/src/chat-conversation-sidebar.css");
const parseCssVars = (block) => {
  const map = new Map();
  for (const match of block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    map.set(match[1], match[2].trim());
  }
  return map;
};
const agentLightBlock =
  (agentCss.match(/\.sf-chat-page\[data-appearance="agent"\]\s*\{([\s\S]*?)\}/)?.[1] ?? "") +
  "\n" +
  (agentSidebarCss.match(/\.sf-chat-page\[data-appearance="agent"\]\s*\{([\s\S]*?)\}/)?.[1] ?? "");
const agentDarkBlock =
  (agentCss.match(/\.sf-chat-page\[data-appearance="agent"\]\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)?.[1] ?? "") +
  "\n" +
  (agentSidebarCss.match(/\.sf-chat-page\[data-appearance="agent"\]\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)?.[1] ?? "");
const agentLightVars = parseCssVars(agentLightBlock);
const agentDarkVars = parseCssVars(agentDarkBlock);
const agentPairs = {
  canvas: "canvas",
  surface: "surface",
  surfaceSoft: "surface-soft",
  bubble: "sf-chat-bubble",
  subtle: "sf-chat-subtle",
  sidebarSurface: "sf-chat-sidebar-surface",
  sidebarBorder: "sf-chat-sidebar-border",
  ink: "ink",
  muted: "muted",
  line: "line",
  lineStrong: "line-strong",
  accent: "accent",
  accentHover: "accent-hover",
  onAccent: "on-accent",
  success: "success",
  successSoft: "success-soft",
  danger: "danger",
  dangerSoft: "danger-soft",
};
for (const [tokenName, cssName] of Object.entries(agentPairs)) {
  const lightCss = normalizeHex(agentLightVars.get(cssName));
  if (lightCss !== normalizeHex(tokens.agentLightColors?.[tokenName])) {
    errors.push(`web agent light --${cssName} (${lightCss ?? "missing"}) differs from ${tokens.agentLightColors?.[tokenName]}`);
  }
  const darkCss = normalizeHex(agentDarkVars.get(cssName));
  if (darkCss !== normalizeHex(tokens.agentDarkColors?.[tokenName])) {
    errors.push(`web agent dark --${cssName} (${darkCss ?? "missing"}) differs from ${tokens.agentDarkColors?.[tokenName]}`);
  }
}
const motionPairs = {
  fastMs: ["motion-fast", 200],
  baseMs: ["motion-base", 340],
  slowMs: ["motion-slow", 520],
};
for (const [tokenName, [cssName]] of Object.entries(motionPairs)) {
  const match = cssVariables.get(cssName)?.match(/^(\d+)ms$/);
  if (!match || Number(match[1]) !== tokens.motion[tokenName]) {
    errors.push(`web motion token --${cssName} differs from ${tokens.motion[tokenName]}ms`);
  }
}
for (const [tokenName, cssName] of Object.entries({
  ui: "weight-ui",
  label: "weight-label",
  strong: "weight-strong",
  heading: "weight-heading",
})) {
  if (Number(cssVariables.get(cssName)) !== tokens.weight[tokenName]) {
    errors.push(`web weight token --${cssName} differs from ${tokens.weight[tokenName]}`);
  }
}

const allowedSizes = ["small", "default", "large"];
for (const [name, component] of Object.entries(contracts.components)) {
  if (!Array.isArray(component.sizes) || component.sizes.length === 0) {
    errors.push(`${name} sizes must contain at least one supported size`);
  }
  for (const size of component.sizes) {
    if (!allowedSizes.includes(size)) {
      errors.push(`${name} has unsupported size: ${size}`);
    }
  }
}
for (const [name, fixture] of Object.entries(fixtures)) {
  const component = contracts.components[name];
  if (!component) {
    errors.push(`fixture has no component contract: ${name}`);
    continue;
  }
  for (const variant of fixture.variants ?? []) {
    if (!component.variants.includes(variant)) {
      errors.push(`${name} fixture variant is not contracted: ${variant}`);
    }
  }
  for (const size of fixture.sizes ?? []) {
    if (!component.sizes.includes(size)) {
      errors.push(`${name} fixture size is not contracted: ${size}`);
    }
  }
}

const audit = classifySurface(publicSurface(root), catalog.collections, await readJson("native/contracts/web-surface.json"));
errors.push(...audit.errors);
if (audit.pending.length) {
  const message = "Public UI exports pending native parity: " + audit.pending.join(", ");
  if (process.argv.includes("--require-complete")) errors.push(message);
  else console.warn(message);
}

async function sourceFiles(relative, extension) {
  const rootPath = path.join(root, relative);
  const entries = await readdir(rootPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "build" || entry.name === "bin" || entry.name === "obj" || entry.name === ".tools") continue;
    const child = path.join(rootPath, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(path.relative(root, child), extension));
    else if (entry.name.endsWith(extension)) files.push(child);
  }
  return files;
}

const platformFiles = {
  android: await sourceFiles("native/android/selfui/src/main/kotlin", ".kt"),
  windows: await sourceFiles("native/windows/src/SelfUI.WinUI", ".cs"),
  apple: await sourceFiles("native/apple/Sources/SelfUI", ".swift"),
};
const platformPatterns = {
  android: (name) => new RegExp(`public\\s+(?:fun\\s+<[^>]+>\\s+|fun\\s+|(?:data\\s+)?class\\s+|object\\s+)SelfUI${name}\\b`),
  windows: (name) => new RegExp(`public\\s+(?:sealed\\s+|abstract\\s+|static\\s+|partial\\s+)*class\\s+SelfUI${name}\\b`),
  apple: (name) => new RegExp(`public\\s+(?:struct|class|enum)\\s+SelfUI${name}\\b`),
};
for (const [platform, files] of Object.entries(platformFiles)) {
  if (catalog.platforms[platform] === "not-applicable") continue;
  const source = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");
  if (/WebView2?|react-dom|@selfui\//.test(source)) {
    errors.push(`native ${platform} renderer contains WebView or web-package dependency`);
  }
  for (const names of Object.values(catalog.collections)) {
    for (const name of names) {
      if (!platformPatterns[platform](name).test(source)) {
        errors.push(`native ${platform} renderer is missing SelfUI${name}`);
      }
    }
  }
}

const markers = {
  "native/android/selfui/src/main/kotlin/dev/selfui/core/SelfUIButton.kt": [
    "public fun SelfUIButton",
    "SelfUIButtonVariant",
  ],
  "native/android/selfui/src/main/kotlin/dev/selfui/core/SelfUITextField.kt": [
    "public fun SelfUITextField",
  ],
  "native/android/selfui/src/main/kotlin/dev/selfui/core/SelfUISwitch.kt": [
    "public fun SelfUISwitch",
  ],
  "native/android/selfui/src/main/kotlin/dev/selfui/core/SelfUISelect.kt": [
    "public fun SelfUISelect",
    "SelfUISelectOption",
    "ExposedDropdownMenuBox",
  ],
  "native/android/selfui/src/main/kotlin/dev/selfui/core/SelfUICheckboxField.kt": [
    "public fun SelfUICheckboxField",
    "TriStateCheckbox",
  ],
  "native/apple/Sources/SelfUI/SelfUIButton.swift": [
    "public struct SelfUIButton",
    "SelfUIButtonVariant",
  ],
  "native/apple/Sources/SelfUI/SelfUITextField.swift": [
    "public struct SelfUITextField",
  ],
  "native/apple/Sources/SelfUI/SelfUISwitch.swift": [
    "public struct SelfUISwitch",
  ],
  "native/windows/src/SelfUI.WinUI/SelfUIButton.xaml.cs": [
    "public sealed partial class SelfUIButton",
    "SelfUIButtonVariant",
  ],
  "native/windows/src/SelfUI.WinUI/SelfUITextField.xaml.cs": [
    "public sealed partial class SelfUITextField",
  ],
  "native/windows/src/SelfUI.WinUI/SelfUISwitch.xaml.cs": [
    "public sealed partial class SelfUISwitch",
  ],
  "native/windows/src/SelfUI.WinUI/SelfUISelect.xaml.cs": [
    "public sealed partial class SelfUISelect",
  ],
  "native/windows/src/SelfUI.WinUI/SelfUIFormFields.cs": [
    "public sealed class SelfUISelectOption",
  ],
  "native/windows/src/SelfUI.WinUI/SelfUICheckboxField.xaml.cs": [
    "public sealed partial class SelfUICheckboxField",
    "IsIndeterminate",
  ],
};
for (const [relative, required] of Object.entries(markers)) {
  let source;
  try {
    source = await existsText(relative);
  } catch {
    errors.push(`missing native renderer: ${relative}`);
    continue;
  }
  for (const marker of required) {
    if (!source.includes(marker)) errors.push(`${relative}: missing ${marker}`);
  }
  if (/WebView2?|react-dom|@selfui\//.test(source)) {
    errors.push(`${relative}: native renderer contains WebView or web-package dependency`);
  }
}

const generated = {
  "native/android/selfui/src/main/kotlin/dev/selfui/core/generated/SelfUITokens.kt": tokens.version,
  "native/apple/Sources/SelfUI/Generated/SelfUITokens.swift": tokens.version,
  "native/windows/src/SelfUI.WinUI/Generated/SelfUITokens.cs": tokens.version,
};
for (const [relative, version] of Object.entries(generated)) {
  const source = await existsText(relative);
  if (!source.includes(version)) errors.push(`${relative}: generated version is stale`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `native contracts: ${Object.values(catalog.collections).flat().length} catalogue entries, ${Object.keys(contracts.components).length} control contracts, ${Object.keys(tokens.colors).length} colors; source declarations checked (not SDK/runtime verification); ${audit.composed.length} composed Web exports, ${audit.pending.length} pending`,
);

