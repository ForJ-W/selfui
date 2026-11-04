import assert from "node:assert/strict";

// 仅验证本任务的 OneDev 控制接口，不输出 URL 查询参数、令牌或序列化任务内容。
const token = process.env.SELFUI_JOB_TOKEN;
assert(token, "缺少本任务 OneDev job token");
const url = new URL("https://dev.shenmo.club/~api/worker/job-data");
url.searchParams.set("token", token);
try {
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  const bytes = await response.arrayBuffer();
  console.log(
    `OneDev worker preflight: HTTP ${response.status}, ${bytes.byteLength} bytes`,
  );
  assert(
    response.status === 200 && bytes.byteLength > 4,
    "OneDev 原生 worker 接口未通过本任务 token 验证；禁止继续发布",
  );
} catch (error) {
  console.error(error.message.replaceAll(token, "<redacted>"));
  process.exitCode = 1;
}
