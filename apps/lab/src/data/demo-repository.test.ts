import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DemoRepository,
  abortableDelay,
  filesInDirectory,
} from "./demo-repository";
import { credentialNameSchema, keyNameSchema } from "../features/hy2/Hy2";

describe("isolated demo adapter", () => {
  let repo: DemoRepository;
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
  it("returns detached resource snapshots", () => {
    const files = repo.peek("files");
    files[0].name = "changed";
    expect(repo.peek("files")[0].name).not.toBe("changed");
  });
  it("cancels delayed reads when the view changes", async () => {
    const ctrl = new AbortController();
    const p = repo.read("apps", "slow", ctrl.signal);
    const assertion = expect(p).rejects.toHaveProperty("name", "AbortError");
    ctrl.abort();
    await assertion;
    expect(vi.getTimerCount()).toBe(0);
  });
  it("rejects an already aborted signal without scheduling a timer", async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    await expect(abortableDelay(100, ctrl.signal)).rejects.toHaveProperty(
      "name",
      "AbortError",
    );
    expect(vi.getTimerCount()).toBe(0);
  });
  it("supports explicitly empty and failing scenarios", async () => {
    expect(await settle(repo.read("files", "empty"))).toEqual([]);
    const p = repo.read("apps", "error");
    const assertion = expect(p).rejects.toThrow("模拟");
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
  });
  it("rejects a duplicate trimmed credential name", async () => {
    const p = repo.issue("credential", " hk-edge-01 ");
    const assertion = expect(p).rejects.toThrow("已存在");
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
  });
  it("only returns deliberately invalid demo values and never stores them in list metadata", async () => {
    const issued = await settle(repo.issue("credential", "qa-node"));
    expect(issued.value).toMatch(/^DEMO_ONLY_NOT_VALID_/);
    expect(repo.peek("credentials").some((x) => x.name === "qa-node")).toBe(
      true,
    );
    expect(JSON.stringify(repo.peek("credentials"))).not.toContain(
      issued.value,
    );
  });
  it("prevents a late issue result after session termination", async () => {
    const p = repo.issue("credential", "late-node");
    const assertion = expect(p).rejects.toThrow("会话已结束");
    repo.endSession();
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
    expect(repo.peek("credentials").some((x) => x.name === "late-node")).toBe(
      false,
    );
  });
  it("revokes one credential without modifying other records", async () => {
    const before = repo.peek("credentials");
    await settle(repo.credentialAction("cred-hk", "revoke"));
    expect(
      repo.peek("credentials").find((x) => x.id === "cred-hk")?.enabled,
    ).toBe(false);
    expect(repo.peek("credentials").find((x) => x.id === "cred-sh")).toEqual(
      before.find((x) => x.id === "cred-sh"),
    );
  });
  it("does not rotate a revoked credential", async () => {
    const p = repo.credentialAction("cred-old", "rotate");
    const assertion = expect(p).rejects.toThrow("不能轮换");
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
  });
  it("keeps a paused transfer stable and resumes it to the selected directory", async () => {
    repo.enqueue([{ name: "qa.txt", size: 10 }], "项目文档");
    const id = repo.getTransfers()[0].id;
    await vi.advanceTimersByTimeAsync(1200);
    repo.transferAction(id, "pause");
    const progress = repo.getTransfers()[0].progress;
    await vi.advanceTimersByTimeAsync(5000);
    expect(repo.getTransfers()[0].progress).toBe(progress);
    repo.transferAction(id, "resume");
    await vi.runAllTimersAsync();
    expect(repo.getTransfers()[0].status).toBe("done");
    expect(repo.peek("files").find((x) => x.name === "qa.txt")?.parent).toBe(
      "项目文档",
    );
  });
  it("cancels a transfer without creating a file record", async () => {
    repo.enqueue([{ name: "cancel.txt", size: 10 }], "");
    repo.transferAction(repo.getTransfers()[0].id, "cancel");
    await vi.runAllTimersAsync();
    expect(repo.peek("files").some((x) => x.name === "cancel.txt")).toBe(false);
  });
  it("retries a deliberately failed transfer and resolves duplicate names", async () => {
    repo.enqueue(
      [
        { name: "repeat.txt", size: 1 },
        { name: "repeat.txt", size: 2 },
      ],
      "",
      true,
    );
    const failed = repo.getTransfers()[0];
    expect(failed.status).toBe("error");
    repo.transferAction(failed.id, "resume");
    await vi.runAllTimersAsync();
    const names = repo
      .peek("files")
      .filter((x) => x.name.startsWith("repeat"))
      .map((x) => x.name);
    expect(new Set(names).size).toBe(2);
  });
  it("completes a deployment even without an open detail view", async () => {
    await settle(repo.deploy("ws-assets"));
    expect(repo.peek("apps").find((x) => x.id === "ws-assets")?.status).toBe(
      "DEPLOYING",
    );
    await vi.runAllTimersAsync();
    expect(repo.peek("apps").find((x) => x.id === "ws-assets")?.status).toBe(
      "RUNNING",
    );
    expect(
      repo.peek("apps").find((x) => x.id === "ws-assets")?.deploymentStep,
    ).toBe(4);
  });
  it("terminates pending simulation timers on logout", async () => {
    await settle(repo.deploy("ws-docs"));
    repo.enqueue([{ name: "paused.txt", size: 20 }], "");
    repo.endSession();
    expect(vi.getTimerCount()).toBe(0);
    expect(repo.getTransfers()[0].status).toBe("paused");
    expect(repo.peek("apps").find((x) => x.id === "ws-docs")?.status).toBe(
      "STOPPED",
    );
  });
  it("rejects conflicting file names without overwriting a record", async () => {
    const p = repo.renameFile("file-release", "部署清单.yaml");
    const assertion = expect(p).rejects.toThrow("同名");
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
    expect(repo.peek("files").find((x) => x.id === "file-release")?.name).toBe(
      "release-notes.md",
    );
  });
  it("rejects a single backslash in file names", async () => {
    const p = repo.renameFile("file-release", "folder\\name");
    const assertion = expect(p).rejects.toThrow("路径分隔符");
    await vi.advanceTimersByTimeAsync(450);
    await assertion;
  });
  it("deletes only explicitly selected file metadata, never folders", async () => {
    await settle(repo.deleteFiles(["folder-design", "file-release"]));
    expect(repo.peek("files").some((x) => x.id === "folder-design")).toBe(true);
    expect(repo.peek("files").some((x) => x.id === "file-release")).toBe(false);
  });
  it("searches all directories and sorts folders before files", () => {
    const files = repo.peek("files");
    expect(filesInDirectory(files, "", "")[0].kind).toBe("folder");
    expect(filesInDirectory(files, "", "秋季")[0].parent).toBe("设计资源");
    expect(
      filesInDirectory(files, "项目文档", "").every(
        (x) => x.parent === "项目文档",
      ),
    ).toBe(true);
  });
});
describe("business form validation", () => {
  it("rejects blank and unsafe site identifiers", () => {
    for (const name of ["", "  ", "a b", "/api", "../bad", "站点"])
      expect(credentialNameSchema.safeParse({ name }).success).toBe(false);
  });
  it("allows stable site identifiers and human-readable integration names", () => {
    expect(credentialNameSchema.parse({ name: "hk-edge_02.local" }).name).toBe(
      "hk-edge_02.local",
    );
    expect(keyNameSchema.parse({ name: " 部署自动化 " }).name).toBe(
      "部署自动化",
    );
  });
});
