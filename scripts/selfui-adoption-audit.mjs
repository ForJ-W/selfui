#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const COMPONENTS = {
  Button: { package: "@selfui/core", import: 'import { Button } from "@selfui/core";', tags: ["button", "action", "submit", "操作"] },
  Input: { package: "@selfui/core", import: 'import { Input } from "@selfui/core";', tags: ["input", "form", "field", "输入", "表单"] },
  Select: { package: "@selfui/core", import: 'import { Select } from "@selfui/core";', tags: ["select", "filter", "dropdown", "筛选", "下拉"] },
  Textarea: { package: "@selfui/core", import: 'import { Textarea } from "@selfui/core";', tags: ["textarea", "editor", "multiline", "文本"] },
  Field: { package: "@selfui/core", import: 'import { Field } from "@selfui/core";', tags: ["field", "label", "error", "表单字段"] },
  Checkbox: { package: "@selfui/core", import: 'import { Checkbox } from "@selfui/core";', tags: ["checkbox", "selection", "选择"] },
  CheckboxField: { package: "@selfui/core", import: 'import { CheckboxField } from "@selfui/core";', tags: ["checkbox", "field", "selection"] },
  SegmentedControl: { package: "@selfui/core", import: 'import { SegmentedControl } from "@selfui/core";', tags: ["segmented", "filter", "tabs", "状态筛选"] },
  SearchField: { package: "@selfui/core", import: 'import { SearchField } from "@selfui/core";', tags: ["search", "query", "搜索"] },
  Tabs: { package: "@selfui/core", import: 'import { Tabs } from "@selfui/core";', tags: ["tabs", "navigation", "标签页"] },
  Breadcrumbs: { package: "@selfui/core", import: 'import { Breadcrumbs } from "@selfui/core";', tags: ["breadcrumb", "path", "directory", "路径", "目录"] },
  Table: { package: "@selfui/core", import: 'import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@selfui/core";', tags: ["table", "record", "data", "表格", "记录"] },
  Pagination: { package: "@selfui/core", import: 'import { Pagination } from "@selfui/core";', tags: ["pagination", "pager", "page", "分页"] },
  ScrollArea: { package: "@selfui/core", import: 'import { ScrollArea } from "@selfui/core";', tags: ["scroll", "overflow", "scrollbar", "滚动", "滚动条"] },
  Dialog: { package: "@selfui/core", import: 'import { Dialog } from "@selfui/core";', tags: ["dialog", "modal", "drawer", "弹窗", "抽屉"] },
  ConfirmDialog: { package: "@selfui/core", import: 'import { ConfirmDialog } from "@selfui/core";', tags: ["confirm", "delete", "danger", "确认", "删除"] },
  ActionMenu: { package: "@selfui/core", import: 'import { ActionMenu } from "@selfui/core";', tags: ["menu", "actions", "more", "操作菜单"] },
  Progress: { package: "@selfui/core", import: 'import { Progress } from "@selfui/core";', tags: ["progress", "upload", "task", "进度"] },
  EmptyState: { package: "@selfui/core", import: 'import { EmptyState } from "@selfui/core";', tags: ["empty", "no data", "空状态", "暂无"] },
  ErrorNotice: { package: "@selfui/core", import: 'import { ErrorNotice } from "@selfui/core";', tags: ["error", "retry", "错误", "重试"] },
  LoadingRows: { package: "@selfui/core", import: 'import { LoadingRows } from "@selfui/core";', tags: ["loading", "skeleton", "加载"] },
  CopyValue: { package: "@selfui/core", import: 'import { CopyValue } from "@selfui/core";', tags: ["copy", "clipboard", "复制"] },
  PageHeader: { package: "@selfui/core", import: 'import { PageHeader } from "@selfui/core";', tags: ["header", "title", "页面标题"] },
  ResourceList: { package: "@selfui/core", import: 'import { ResourceList } from "@selfui/core";', tags: ["list", "resource", "card list", "列表", "资源"] },
  Badge: { package: "@selfui/core", import: 'import { Badge } from "@selfui/core";', tags: ["status", "state", "badge", "状态", "徽标"] },
  Tag: { package: "@selfui/core", import: 'import { Tag } from "@selfui/core";', tags: ["tag", "label", "标签"] },
  KeyValue: { package: "@selfui/core", import: 'import { KeyValue } from "@selfui/core";', tags: ["details", "metadata", "key value", "详情", "元数据"] },
  AppShell: { package: "@selfui/application", import: 'import { AppShell } from "@selfui/application";', tags: ["shell", "sidebar", "navigation", "admin", "应用外壳", "侧栏"] },
  FormDialog: { package: "@selfui/application", import: 'import { FormDialog } from "@selfui/application";', tags: ["form dialog", "modal form", "表单弹窗"] },
  LoadState: { package: "@selfui/application", import: 'import { LoadState } from "@selfui/application";', tags: ["loading", "error", "query", "异步状态"] },
  AuthLayout: { package: "@selfui/auth", import: 'import { AuthLayout } from "@selfui/auth";', tags: ["login", "auth", "authentication", "登录", "认证"] },
  PasswordInput: { package: "@selfui/auth", import: 'import { PasswordInput } from "@selfui/auth";', tags: ["password", "secret", "密码"] },
  AccountSettings: { package: "@selfui/account", import: 'import { AccountSettings } from "@selfui/account";', tags: ["account", "profile", "security", "账户", "安全"] },
};

const RECIPES = [
  { id: "file-browser", name: "文件浏览器", tags: ["file", "files", "directory", "folder", "list", "pagination", "scrollbar", "文件", "目录", "文件管理", "文件列表", "分页", "滚动条"], components: ["AppShell", "PageHeader", "SearchField", "SegmentedControl", "Breadcrumbs", "ScrollArea", "ResourceList", "Pagination", "EmptyState", "ActionMenu", "Dialog", "Progress"] },
  { id: "admin-list", name: "后台资源列表", tags: ["admin", "list", "table", "crud", "pagination", "后台", "列表", "资源管理", "分页"], components: ["AppShell", "PageHeader", "SearchField", "Table", "Pagination", "ActionMenu", "Dialog", "ConfirmDialog", "EmptyState", "ErrorNotice"] },
  { id: "settings-form", name: "设置表单", tags: ["settings", "form", "configuration", "设置", "配置", "表单"], components: ["AppShell", "PageHeader", "Field", "Input", "Select", "Textarea", "CheckboxField", "Button", "ErrorNotice", "FormDialog"] },
  { id: "auth-screen", name: "认证页面", tags: ["login", "auth", "sign in", "password", "登录", "认证", "密码"], components: ["AuthLayout", "PasswordInput", "Field", "Input", "Button", "ErrorNotice", "LoadState"] },
  { id: "dns-record-editor", name: "DNS 记录编辑器", tags: ["dns", "record", "zone", "domain", "DNS", "记录", "区域"], components: ["AppShell", "PageHeader", "Table", "ScrollArea", "Tabs", "SearchField", "Select", "Dialog", "Textarea", "Badge", "CopyValue", "EmptyState"] },
  { id: "credential-list", name: "凭据/密钥列表", tags: ["credential", "key", "secret", "凭据", "密钥", "令牌"], components: ["AppShell", "PageHeader", "SegmentedControl", "SearchField", "ResourceList", "Badge", "ActionMenu", "Dialog", "EmptyState", "Pagination"] },
];

const RULES = [
  { id: "native-button", re: /<button\b/g, component: "Button", severity: "high", reason: "发现原生 button，应优先使用 SelfUI Button。" },
  { id: "native-input", re: /<input\b/g, component: "Input", severity: "high", reason: "发现原生 input；应使用 Input/Field/PasswordInput 等对应 SelfUI 控件。" },
  { id: "native-select", re: /<select\b/g, component: "Select", severity: "high", reason: "发现原生 select，应使用 SelfUI Select。" },
  { id: "native-textarea", re: /<textarea\b/g, component: "Textarea", severity: "high", reason: "发现原生 textarea，应使用 SelfUI Textarea。" },
  { id: "native-table", re: /<table\b/g, component: "Table", severity: "high", reason: "发现原生 table，应使用 SelfUI Table 结构组件。" },
  { id: "native-progress", re: /<progress\b/g, component: "Progress", severity: "high", reason: "发现原生 progress，应使用 SelfUI Progress。" },
  { id: "native-dialog", re: /<dialog\b/g, component: "Dialog", severity: "high", reason: "发现原生 dialog，应使用 SelfUI Dialog/ConfirmDialog。" },
  { id: "native-tabs", re: /role=["']tab(?:list|panel)?["']/g, component: "Tabs", severity: "high", reason: "发现自建 tab 语义，应使用 SelfUI Tabs 或 SegmentedControl。" },
  { id: "custom-pagination", re: /(?:pagination|pager|分页)/gi, component: "Pagination", severity: "medium", reason: "发现分页相关实现；确认是否可以直接使用 SelfUI Pagination。" },
  { id: "custom-scroll", re: /overflow-(?:x|y)?:?\s*(?:auto|scroll)|overflow\s*:\s*(?:auto|scroll)/gi, component: "ScrollArea", severity: "medium", reason: "发现自定义 overflow 滚动区域，应使用 SelfUI ScrollArea 统一滚动条和键盘行为。" },
  { id: "custom-clipboard", re: /navigator\.clipboard|writeText\s*\(/g, component: "CopyValue", severity: "medium", reason: "发现自建复制逻辑；可用 SelfUI CopyValue 统一反馈和可访问性。" },
  { id: "custom-empty", re: /(?:暂无|没有|no data|empty state|未找到)/gi, component: "EmptyState", severity: "low", reason: "发现空数据文案；确认是否应统一为 SelfUI EmptyState。" },
];

function usage() {
  console.log(`SelfUI consumer audit\n\n` +
    `  node scripts/selfui-adoption-audit.mjs --root <src> [options]\n\n` +
    `Options:\n` +
    `  --project <name>       report label\n` +
    `  --query <text>         search recipes/components instead of scanning\n` +
    `  --format json|markdown  output format (default markdown)\n` +
    `  --out <file>           write output file\n` +
    `  --fail-on <severity>   exit 1 when findings at/above high|medium|low\n` +
    `  --include-tests        include test files\n`);
}

function args(argv) {
  const out = { format: "markdown", includeTests: false };
  for (let i = 0; i < argv.length; i += 1) {
    const item = argv[i];
    if (item === "--help" || item === "-h") out.help = true;
    else if (item === "--include-tests") out.includeTests = true;
    else if (item.startsWith("--") && i + 1 < argv.length) out[item.slice(2)] = argv[++i];
  }
  return out;
}

async function filesUnder(root, includeTests) {
  const result = [];
  async function visit(directory) {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      if (["node_modules", "dist", "build", "vendor", ".git"].includes(entry.name)) continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) await visit(full);
      else if (/\.(?:tsx?|jsx?|css)$/.test(entry.name) && (includeTests || !/\.test\./.test(entry.name))) result.push(full);
    }
  }
  await visit(root);
  return result;
}

function sourceMatches(text, re) {
  return [...text.matchAll(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`))].length;
}

function adoptedComponents(text) {
  const found = new Set();
  for (const match of text.matchAll(/import\s*\{([\s\S]*?)\}\s*from\s*["']@selfui\/[^"']+["']/g)) {
    for (const name of match[1].split(",")) {
      const clean = name.trim().split(/\s+as\s+/)[0];
      if (COMPONENTS[clean]) found.add(clean);
    }
  }
  for (const name of Object.keys(COMPONENTS)) if (new RegExp(`\\b${name}\\b`).test(text) && text.includes("@selfui/")) found.add(name);
  return found;
}

function searchCatalog(query) {
  const terms = query.toLowerCase().split(/[\s,，/]+/).filter(Boolean);
  const candidates = [];
  for (const [name, item] of Object.entries(COMPONENTS)) {
    const haystack = `${name} ${item.package} ${item.tags.join(" ")}`.toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 2 : 0), 0);
    if (score) candidates.push({ type: "component", name, package: item.package, score, import: item.import });
  }
  for (const recipe of RECIPES) {
    const haystack = `${recipe.name} ${recipe.tags.join(" ")}`.toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 3 : 0), 0);
    if (score) candidates.push({ type: "recipe", name: recipe.name, id: recipe.id, score, components: recipe.components });
  }
  return candidates.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 12);
}

function markdown(report) {
  if (report.query) {
    const lines = [
      `# SelfUI component/recipe search: ${report.project}`,
      "",
      `- 检索：${report.query}`,
      "",
      "## 检索结果",
      "",
    ];
    lines.push(...report.results.map((item) => item.type === "recipe"
      ? `- **应用方案** ${item.name}（${item.id}）：${item.components.join(", ")}`
      : `- **组件** ${item.name}（${item.package}）：${item.import}`));
    return lines.join("\n");
  }
  const lines = [
    `# SelfUI adoption audit: ${report.project}`,
    "",
    `- 扫描目录：\`${report.root}\``,
    `- 扫描文件：${report.filesScanned}`,
    `- 已接入组件：${report.adopted.length ? report.adopted.join(", ") : "无"}`,
    "",
  ];
  lines.push("## 建议", "", "| 严重度 | 文件 | 建议组件 | 原因 |", "|---|---|---|---|");
  if (!report.findings.length) lines.push("| - | - | - | 未发现缺少 SelfUI 的可替代控件。 |");
  for (const finding of report.findings) {
    lines.push(`| ${finding.severity} | ${finding.files.join("<br>")} | ${finding.component}（${finding.package}） | ${finding.reason} |`);
  }
  if (report.coveredFindings?.length) lines.push("", `已接入组件命中语义检查 ${report.coveredFindings.length} 项，仅需人工确认，不作为缺陷。`);
  lines.push("", `统计：high=${report.summary.high}，medium=${report.summary.medium}，low=${report.summary.low}`);
  return lines.join("\n");
}

async function main() {
  const options = args(process.argv.slice(2));
  if (options.help) return usage();
  if (options.query) {
    const report = { query: options.query, project: options.project ?? "catalog", results: searchCatalog(options.query) };
    const output = options.format === "json" ? JSON.stringify(report, null, 2) : markdown(report);
    if (options.out) await fs.writeFile(path.resolve(options.out), output + "\n"); else console.log(output);
    return;
  }
  if (!options.root) throw new Error("缺少 --root；用 --query 可检索方案");
  const root = path.resolve(options.root);
  const sourceFiles = await filesUnder(root, options.includeTests);
  const allText = (await Promise.all(sourceFiles.map((file) => fs.readFile(file, "utf8")))).join("\n");
  const adopted = [...adoptedComponents(allText)].sort();
  const findings = [];
  for (const rule of RULES) {
    const matched = [];
    for (const file of sourceFiles) {
      const text = await fs.readFile(file, "utf8");
      if (sourceMatches(text, rule.re)) matched.push({ file: path.relative(root, file).replaceAll("\\", "/"), count: sourceMatches(text, rule.re) });
    }
    if (!matched.length) continue;
    const component = COMPONENTS[rule.component];
    findings.push({ id: rule.id, severity: rule.severity, component: rule.component, package: component.package, import: component.import, reason: rule.reason, count: matched.reduce((sum, item) => sum + item.count, 0), files: matched.map((item) => `${item.file} (${item.count})`), alreadyAdopted: adopted.includes(rule.component) });
  }
  const coveredFindings = findings.filter((item) => item.alreadyAdopted);
  const actionableFindings = findings.filter((item) => !item.alreadyAdopted);
  const summary = { high: actionableFindings.filter((item) => item.severity === "high").length, medium: actionableFindings.filter((item) => item.severity === "medium").length, low: actionableFindings.filter((item) => item.severity === "low").length };
  const report = { project: options.project ?? path.basename(root), root, filesScanned: sourceFiles.length, adopted, findings: actionableFindings, coveredFindings, summary };
  const output = options.format === "json" ? JSON.stringify(report, null, 2) : markdown(report);
  if (options.out) await fs.writeFile(path.resolve(options.out), output + "\n"); else console.log(output);
  if (options["fail-on"]) {
    const order = { high: 3, medium: 2, low: 1 };
    const threshold = order[options["fail-on"]] ?? 3;
    if (report.findings.some((item) => order[item.severity] >= threshold)) process.exitCode = 1;
  }
}

main().catch((error) => { console.error(`SelfUI audit failed: ${error.message}`); process.exitCode = 2; });
