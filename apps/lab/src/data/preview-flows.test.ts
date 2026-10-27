import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DemoRepository } from "./demo-repository";
import type { AppDraft } from "./types";
import { appDraftSchema } from "../features/zuo/CreateApp";
describe("expanded preview workflows", () => {
  let repo: DemoRepository;
  const draft: AppDraft = {
    name: "测试应用",
    siteId: "site-hk",
    environment: "DEV",
    image: "nginx:stable-alpine",
    artifactSha256: "",
    port: 8080,
    cpu: 500,
    memory: 256,
  };
  beforeEach(() => {
    vi.useFakeTimers();
    repo = new DemoRepository();
  });
  afterEach(() => {
    repo.dispose();
    vi.useRealTimers();
  });
  async function settle<T>(promise: Promise<T>) {
    await vi.advanceTimersByTimeAsync(450);
    return promise;
  }
  async function reject(promise: Promise<unknown>, message: string) {
    const assertion = expect(promise).rejects.toThrow(message);
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
  }
  it("creates neutral sites without binding an executor", async () => {
    const id = await settle(
      repo.createSite({ name: "新站点", region: "东京", instance: "亚太接入" }),
    );
    expect(repo.peek("sites").find((s) => s.id === id)).toMatchObject({
      runtime: "",
      trusted: false,
      status: "DISCOVERED",
      cpu: 0,
    });
  });
  it("does not allow applications on an unregistered site", async () => {
    await reject(
      repo.createApp({ ...draft, siteId: "site-pending" }),
      "可调度",
    );
    expect(repo.peek("apps")).toHaveLength(4);
  });
  it("creates and deploys an application with the selected budget", async () => {
    const before = repo.peek("sites")[0];
    const id = await settle(repo.createApp(draft));
    expect(repo.peek("apps")[0]).toMatchObject({
      id,
      siteId: "site-hk",
      port: 8080,
      environment: "DEV",
      status: "STOPPED",
    });
    expect(repo.peek("sites")[0].cpuUsed).toBe(before.cpuUsed + 500);
    await settle(repo.deploy(id));
    await vi.runAllTimersAsync();
    expect(repo.peek("apps")[0].status).toBe("RUNNING");
  });
  it("requires HTTPS and a digest for a HOST application", async () => {
    await reject(repo.createApp({ ...draft, siteId: "site-sg" }), "SHA-256");
    const id = await settle(
      repo.createApp({
        ...draft,
        siteId: "site-sg",
        image: "https://example.invalid/app",
        artifactSha256: "b".repeat(64),
      }),
    );
    expect(repo.peek("apps")[0].id).toBe(id);
  });
  it("rejects over-budget allocations and invalid ports", async () => {
    await reject(repo.createApp({ ...draft, cpu: 100000 }), "容量");
    await reject(repo.createApp({ ...draft, port: 70000 }), "端口");
    expect(appDraftSchema.safeParse({ ...draft, port: 0 }).success).toBe(false);
  });
  it("drains without stopping existing applications and prevents new placement", async () => {
    await settle(repo.toggleDrain("site-hk"));
    expect(repo.peek("apps")[0].status).toBe("RUNNING");
    await reject(repo.createApp(draft), "可调度");
    await settle(repo.toggleDrain("site-hk"));
    expect(repo.peek("sites")[0].status).toBe("ALLOCATABLE");
  });
  it("moves only the chosen metadata and preserves node placement", async () => {
    const before = repo.peek("files").find((f) => f.id === "file-release")!;
    await settle(repo.moveFiles([before.id], "设计资源"));
    expect(repo.peek("files").find((f) => f.id === before.id)).toMatchObject({
      parent: "设计资源",
      node: before.node,
    });
  });
  it("rejects a conflicting batch move atomically", async () => {
    await settle(repo.renameFile("file-plan", "release-notes.md"));
    await reject(
      repo.moveFiles(["file-config", "file-release"], "项目文档"),
      "同名",
    );
    expect(repo.peek("files").find((f) => f.id === "file-config")?.parent).toBe(
      "",
    );
  });
  it("honors upload node selection and rejects offline nodes", () => {
    expect(() =>
      repo.enqueue([{ name: "x.txt", size: 100 }], "", false, "node-old"),
    ).toThrow("在线节点");
    repo.enqueue([{ name: "x.txt", size: 100 }], "", false, "node-sh");
    expect(repo.getTransfers()[0].node).toBe("上海节点");
  });
  it("simulates downloads without creating duplicate file records", async () => {
    const before = repo.peek("files");
    repo.downloadFile("file-guide");
    await vi.runAllTimersAsync();
    expect(repo.getTransfers()[0]).toMatchObject({
      direction: "download",
      status: "done",
    });
    expect(repo.peek("files")).toEqual(before);
  });
  it("generates invalid preview links and revokes only the selected share", async () => {
    const link = await settle(repo.shareFile("file-release", 7));
    expect(new URL(link).hostname).toBe("share.example.invalid");
    const id = repo.peek("shares")[0].id;
    await settle(repo.revokeShare(id));
    expect(repo.peek("shares")[0].enabled).toBe(false);
    expect(
      repo.peek("shares").find((s) => s.id === "share-guide")?.enabled,
    ).toBe(true);
  });
  it("removes associated shares on file deletion", async () => {
    await settle(repo.deleteFiles(["file-guide"]));
    expect(repo.peek("shares").some((s) => s.fileId === "file-guide")).toBe(
      false,
    );
  });
  it("keeps paused and failed transfers when clearing completed records", async () => {
    repo.downloadFile("file-guide");
    await vi.runAllTimersAsync();
    repo.clearCompletedTransfers();
    expect(repo.getTransfers().map((t) => t.status)).toEqual([
      "paused",
      "error",
    ]);
  });
  it("rejects late creation after ending the preview session", async () => {
    const p = repo.createApp(draft);
    repo.endSession();
    await reject(p, "会话已结束");
    expect(repo.peek("apps")).toHaveLength(4);
  });
});
