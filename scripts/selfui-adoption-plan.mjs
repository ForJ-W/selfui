#!/usr/bin/env node
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const auditScript = fileURLToPath(new URL("./selfui-adoption-audit.mjs", import.meta.url));
const COMPONENT_PACKAGES = {
  core: "@selfui/core",
  application: "@selfui/application",
  auth: "@selfui/auth",
  account: "@selfui/account",
};

function args(argv) {
  const result = { format: "markdown" };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--help" || value === "-h") result.help = true;
    else if (value.startsWith("--") && index + 1 < argv.length) result[value.slice(2)] = argv[++index];
  }
  return result;
}

function usage() {
  console.log(`SelfUI adoption plan\n\n  node scripts/selfui-adoption-plan.mjs --query <intent> --project <name> --root <src> [options]\n\nOptions:\n  --format json|markdown  output format (default markdown)\n  --out <file>            write output file\n`);
}

async function jsonFromAudit(argumentsList) {
  const { stdout } = await run(process.execPath, [auditScript, ...argumentsList, "--format", "json"]);
  return JSON.parse(stdout);
}

function buildPlan(query, project, root, search, audit) {
  const recipes = search.results.filter((item) => item.type === "recipe");
  const names = [...new Set([
    ...recipes.flatMap((recipe) => recipe.components),
    ...search.results.filter((item) => item.type === "component").map((item) => item.name),
  ])];
  const catalogComponents = new Map(
    search.results
      .filter((item) => item.type === "component")
      .map((item) => [item.name, item]),
  );
  const components = names.map((name) => {
    const direct = catalogComponents.get(name);
    const packageName = direct?.package ?? COMPONENT_PACKAGES[name.split(".")[0]] ?? "@selfui/core";
    return {
      name,
      package: direct?.package ?? packageName,
      import: direct?.import ?? `import { ${name} } from "${packageName}";`,
      adopted: audit.adopted.includes(name),
    };
  });
  return {
    query,
    project,
    root,
    recipes: recipes.map(({ id, name, score, components: recipeComponents }) => ({ id, name, score, components: recipeComponents })),
    components,
    missing: components.filter((item) => !item.adopted),
    adopted: audit.adopted,
    audit: {
      filesScanned: audit.filesScanned,
      findings: audit.findings,
      coveredFindings: audit.coveredFindings ?? [],
      summary: audit.summary,
    },
  };
}

function markdown(plan) {
  const lines = [
    `# SelfUI adoption plan: ${plan.project}`,
    "",
    `- 检索意图：${plan.query}`,
    `- 扫描目录：\`${plan.root}\``,
    `- 扫描文件：${plan.audit.filesScanned}`,
    "",
    "## 推荐应用方案",
    "",
  ];
  if (plan.recipes.length) lines.push(...plan.recipes.map((recipe) => `- **${recipe.name}**（${recipe.id}）：${recipe.components.join(", ")}`));
  else lines.push("- 未匹配到预设方案；请按组件结果逐项确认。");
  lines.push("", "## 当前项目缺口", "");
  if (plan.missing.length) {
    lines.push(...plan.missing.map((item) => `- **${item.name}**（${item.package}）`));
    lines.push("", "### 可直接复制的导入候选", "", "```tsx", ...plan.missing.map((item) => item.import), "```");
  } else {
    lines.push("- 无缺口：检索到的组件均已接入当前项目。");
  }
  lines.push("", "## 源码审计", "", `- high=${plan.audit.summary.high}，medium=${plan.audit.summary.medium}，low=${plan.audit.summary.low}`);
  if (plan.audit.findings.length) {
    lines.push("", ...plan.audit.findings.map((finding) => `- ${finding.severity}：${finding.component} → ${finding.files.join(", ")}`));
  } else {
    lines.push("- 未发现缺少 SelfUI 的可替代控件。");
  }
  if (plan.audit.coveredFindings.length) lines.push(`- 已接入组件命中语义检查 ${plan.audit.coveredFindings.length} 项，仅需人工确认。`);
  return lines.join("\n");
}

async function main() {
  const options = args(process.argv.slice(2));
  if (options.help || !options.query || !options.root) return usage();
  const root = path.resolve(options.root);
  const project = options.project ?? path.basename(root);
  const search = await jsonFromAudit(["--query", options.query]);
  const audit = await jsonFromAudit(["--project", project, "--root", root]);
  const plan = buildPlan(options.query, project, root, search, audit);
  const output = options.format === "json" ? JSON.stringify(plan, null, 2) : markdown(plan);
  if (options.out) await fs.writeFile(path.resolve(options.out), output + "\n");
  else console.log(output);
}

main().catch((error) => {
  console.error(`SelfUI adoption plan failed: ${error.message}`);
  process.exitCode = 2;
});