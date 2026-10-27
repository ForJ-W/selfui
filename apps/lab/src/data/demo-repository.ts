import { initialResources, initialTransfers } from "./fixtures";
import {
  nowLabel,
  type AppDraft,
  type SiteRecord,
  type Credential,
  type FileRecord,
  type Resource,
  type Resources,
  type Scenario,
  type Transfer,
} from "./types";

export function abortableDelay(
  ms: number,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("请求已取消", "AbortError"));
      return;
    }
    const abort = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      reject(new DOMException("请求已取消", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", abort, { once: true });
  });
}
/** In-memory interaction adapter. Never connects to a real API or reads file contents. */
export class DemoRepository {
  private data: Resources = structuredClone(initialResources);
  private transfers: Transfer[] = structuredClone(initialTransfers);
  private listeners = new Set<() => void>();
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private epoch = 0;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  getTransfers = () => this.transfers;
  peek<K extends Resource>(key: K): Resources[K] {
    return structuredClone(this.data[key]);
  }
  private emit() {
    for (const listener of this.listeners) listener();
  }
  async read<K extends Resource>(
    key: K,
    scenario: Scenario,
    signal?: AbortSignal,
  ): Promise<Resources[K]> {
    await abortableDelay(scenario === "slow" ? 2200 : 300, signal);
    if (scenario === "error")
      throw new Error("这是模拟的连接错误。恢复后重试，不会请求真实服务。");
    return scenario === "empty"
      ? ([] as unknown as Resources[K])
      : this.peek(key);
  }
  private async guard() {
    const epoch = this.epoch;
    await abortableDelay(420);
    if (epoch !== this.epoch) throw new Error("演示会话已结束，请重新进入。");
  }
  async createApp(input: AppDraft) {
    await this.guard();
    const site = this.data.sites.find((x) => x.id === input.siteId);
    if (
      !site ||
      !(
        site.status === "ALLOCATABLE" ||
        (site.status === "ISOLATION_LIMITED" && site.trusted)
      )
    )
      throw new Error("请选择可调度站点");
    const name = input.name.trim();
    if (!name || name.length > 64) throw new Error("应用名称为 1–64 个字符");
    if (this.data.apps.some((x) => x.name === name))
      throw new Error("应用名称已存在");
    if (!Number.isInteger(input.port) || input.port < 1 || input.port > 65535)
      throw new Error("端口应为 1–65535");
    if (
      !Number.isFinite(input.cpu) ||
      input.cpu < 100 ||
      input.cpu > site.cpu - site.cpuUsed ||
      !Number.isFinite(input.memory) ||
      input.memory < 64 ||
      input.memory > site.memory - site.memoryUsed
    )
      throw new Error("资源配额超出站点可用容量");
    if (!input.image.trim()) throw new Error("请填写应用来源");
    if (
      site.runtime === "HOST" &&
      (!/^https:\/\//.test(input.image) ||
        !/^[a-fA-F0-9]{64}$/.test(input.artifactSha256))
    )
      throw new Error("主机应用需要 HTTPS Linux ELF 地址与 SHA-256");
    const id = "ws-" + crypto.randomUUID().slice(0, 8);
    this.data.apps.unshift({
      id,
      name,
      siteId: site.id,
      site: site.name,
      environment: input.environment,
      port: input.port,
      image: input.image.trim(),
      artifactSha256: input.artifactSha256,
      description: "",
      cpu: `${input.cpu} mCPU`,
      memory: `${input.memory} MiB`,
      status: "STOPPED",
      domain: "—",
      version: "v0",
      updated: nowLabel(),
      deploymentStep: 0,
      logs: [],
    });
    site.cpuUsed += input.cpu;
    site.memoryUsed += input.memory;
    this.emit();
    return id;
  }
  async createSite(input: { name: string; region: string; instance: string }) {
    await this.guard();
    if (!input.name.trim() || input.name.trim().length > 64)
      throw new Error("请输入 1–64 个字符的站点名称");
    if (this.data.sites.some((x) => x.name === input.name.trim()))
      throw new Error("站点名称已存在");
    const site: SiteRecord = {
      id: "site-" + crypto.randomUUID().slice(0, 8),
      name: input.name.trim(),
      region: input.region.trim() || "未指定",
      instance: input.instance,
      runtime: "",
      status: "DISCOVERED",
      trusted: false,
      cpu: 0,
      cpuUsed: 0,
      memory: 0,
      memoryUsed: 0,
      heartbeat: "尚未连接",
    };
    this.data.sites.unshift(site);
    this.emit();
    return site.id;
  }
  async toggleDrain(id: string) {
    await this.guard();
    const site = this.data.sites.find((x) => x.id === id);
    if (!site || !site.runtime || site.status === "OFFLINE")
      throw new Error("该站点尚不可调度");
    site.status =
      site.status === "DRAINING"
        ? site.runtime === "HOST"
          ? "ISOLATION_LIMITED"
          : "ALLOCATABLE"
        : "DRAINING";
    this.emit();
  }
  async moveFiles(ids: string[], parent: string) {
    await this.guard();
    const chosen = this.data.files.filter(
      (x) => ids.includes(x.id) && x.kind === "file",
    );
    const names = new Set<string>();
    for (const file of chosen) {
      if (
        names.has(file.name) ||
        this.data.files.some(
          (x) =>
            !ids.includes(x.id) && x.parent === parent && x.name === file.name,
        )
      )
        throw new Error("目标目录已有同名文件");
      names.add(file.name);
    }
    for (const file of chosen) {
      file.parent = parent;
      file.updated = nowLabel();
    }
    this.emit();
  }
  async shareFile(id: string, days: number) {
    await this.guard();
    const file = this.data.files.find((x) => x.id === id && x.kind === "file");
    if (!file) throw new Error("文件不存在");
    if (![1, 7, 30].includes(days)) throw new Error("请选择有效期");
    const share = {
      id: crypto.randomUUID(),
      fileId: file.id,
      name: file.name,
      enabled: true,
      expires: new Date(Date.now() + days * 86400000)
        .toISOString()
        .slice(0, 10),
    };
    this.data.shares.unshift(share);
    this.emit();
    return `https://share.example.invalid/${share.id}`;
  }
  async revokeShare(id: string) {
    await this.guard();
    const share = this.data.shares.find((x) => x.id === id);
    if (share) share.enabled = false;
    this.emit();
  }
  downloadFile(id: string) {
    const file = this.data.files.find((x) => x.id === id && x.kind === "file");
    if (!file) throw new Error("文件不存在");
    const transfer: Transfer = {
      id: crypto.randomUUID(),
      name: file.name,
      parent: file.parent,
      size: file.size,
      progress: 0,
      status: "running",
      node: file.node,
      direction: "download",
    };
    this.transfers = [transfer, ...this.transfers];
    this.advanceTransfer(transfer.id, this.epoch);
    this.emit();
  }
  async deploy(id: string) {
    await this.guard();
    const app = this.data.apps.find((x) => x.id === id);
    if (!app) throw new Error("应用不存在");
    if (app.status === "DEPLOYING") throw new Error("部署已在进行中");
    app.status = "DEPLOYING";
    app.deploymentStep = 0;
    app.logs = ["[演示] 创建部署任务，正在检查站点"];
    this.emit();
    this.advanceDeployment(id, this.epoch);
  }
  private advanceDeployment(id: string, epoch: number) {
    const key = `deploy:${id}`;
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        if (epoch !== this.epoch) return;
        const app = this.data.apps.find((x) => x.id === id);
        if (!app || app.status !== "DEPLOYING") return;
        app.deploymentStep++;
        app.logs.push(
          [
            "",
            "[演示] 运行环境检查完成",
            "[演示] 镜像准备完成",
            "[演示] 应用启动，执行健康检查",
            "[演示] 健康检查通过，应用已就绪",
          ][app.deploymentStep],
        );
        if (app.deploymentStep >= 4) {
          app.status = "RUNNING";
          app.updated = nowLabel();
          app.version = `v${Number(app.version.slice(1)) + 1}`;
        } else this.advanceDeployment(id, epoch);
        this.emit();
      }, 900),
    );
  }
  async stopApp(id: string) {
    await this.guard();
    const app = this.data.apps.find((x) => x.id === id);
    if (!app) throw new Error("应用不存在");
    if (app.status === "DEPLOYING") throw new Error("请等待部署任务结束");
    app.status = "STOPPED";
    app.updated = nowLabel();
    app.logs.push("[演示] 应用已停止");
    this.emit();
  }
  async renameFile(id: string, name: string) {
    await this.guard();
    const file = this.data.files.find((x) => x.id === id);
    if (!file) throw new Error("文件不存在");
    const trimmed = name.trim();
    if (!trimmed || trimmed.includes("/") || trimmed.includes("\\"))
      throw new Error("请输入不含路径分隔符的名称");
    if (
      this.data.files.some(
        (x) => x.id !== id && x.parent === file.parent && x.name === trimmed,
      )
    )
      throw new Error("当前目录已有同名文件");
    file.name = trimmed;
    file.updated = nowLabel();
    this.emit();
  }
  async deleteFiles(ids: string[]) {
    await this.guard();
    this.data.files = this.data.files.filter(
      (x) => !(x.kind === "file" && ids.includes(x.id)),
    );
    this.data.shares = this.data.shares.filter((x) => !ids.includes(x.fileId));
    this.emit();
  }
  async issue(kind: Credential["kind"], name: string) {
    await this.guard();
    const normalized = name.trim();
    if (!normalized) throw new Error("名称不能为空");
    if (
      this.data.credentials.some(
        (x) => x.kind === kind && x.name === normalized,
      )
    )
      throw new Error("该名称已存在，请使用其他名称");
    const id = crypto.randomUUID();
    const date = nowLabel();
    this.data.credentials = [
      {
        id,
        name: normalized,
        kind,
        enabled: true,
        created: date,
        updated: date,
      },
      ...this.data.credentials,
    ];
    this.emit();
    return {
      name: normalized,
      value: `DEMO_ONLY_NOT_VALID_${id.replaceAll("-", "")}`,
    };
  }
  async credentialAction(id: string, action: "rotate" | "revoke" | "enable") {
    await this.guard();
    const item = this.data.credentials.find((x) => x.id === id);
    if (!item) throw new Error("凭据不存在");
    if (action === "rotate" && !item.enabled)
      throw new Error("已撤销的凭据不能轮换");
    item.updated = nowLabel();
    if (action !== "rotate") item.enabled = action === "enable";
    this.emit();
    return action === "rotate"
      ? {
          name: item.name,
          value: `DEMO_ONLY_NOT_VALID_${crypto.randomUUID().replaceAll("-", "")}`,
        }
      : undefined;
  }
  enqueue(
    files: { name: string; size: number }[],
    parent: string,
    failFirst = false,
    nodeId = "",
  ) {
    const total = files.reduce((sum, file) => sum + file.size, 0);
    const node = this.data.nodes.find(
      (x) =>
        (!nodeId || x.id === nodeId) &&
        x.online &&
        x.enabled &&
        x.capacity - x.used >= total,
    );
    if (!node) throw new Error("没有容量足够的在线节点");
    const items: Transfer[] = files.map((file, index) => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      parent,
      progress: 0,
      status: failFirst && index === 0 ? "error" : "running",
      node: node.name,
      direction: "upload",
    }));
    this.transfers = [...items, ...this.transfers];
    for (const t of items)
      if (t.status === "running") this.advanceTransfer(t.id, this.epoch);
    this.emit();
  }
  clearCompletedTransfers() {
    this.transfers = this.transfers.filter(
      (t) => t.status !== "done" && t.status !== "cancelled",
    );
    this.emit();
  }
  transferAction(id: string, action: "pause" | "resume" | "cancel") {
    const item = this.transfers.find((x) => x.id === id);
    if (!item || item.status === "done" || item.status === "cancelled") return;
    const timer = this.timers.get(id);
    if (timer) clearTimeout(timer);
    this.timers.delete(id);
    this.transfers = this.transfers.map((x) =>
      x.id === id
        ? {
            ...x,
            status:
              action === "pause"
                ? "paused"
                : action === "cancel"
                  ? "cancelled"
                  : "running",
          }
        : x,
    );
    if (action === "resume") this.advanceTransfer(id, this.epoch);
    this.emit();
  }
  private advanceTransfer(id: string, epoch: number) {
    this.timers.set(
      id,
      setTimeout(() => {
        this.timers.delete(id);
        if (epoch !== this.epoch) return;
        const item = this.transfers.find((x) => x.id === id);
        if (!item || item.status !== "running") return;
        const progress = Math.min(100, item.progress + 7);
        this.transfers = this.transfers.map((x) =>
          x.id === id
            ? { ...x, progress, status: progress === 100 ? "done" : "running" }
            : x,
        );
        if (progress === 100 && item.direction !== "download") {
          let name = item.name;
          let suffix = 1;
          while (
            this.data.files.some(
              (x) => x.parent === item.parent && x.name === name,
            )
          )
            name = `${item.name} (${suffix++})`;
          this.data.files = [
            ...this.data.files,
            {
              id: crypto.randomUUID(),
              name,
              parent: item.parent,
              size: item.size,
              kind: "file",
              node: item.node,
              updated: nowLabel(),
            },
          ];
        } else if (progress < 100) this.advanceTransfer(id, epoch);
        this.emit();
      }, 900),
    );
  }
  endSession() {
    this.epoch++;
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    this.transfers = this.transfers.map((x) =>
      x.status === "running" ? { ...x, status: "paused" } : x,
    );
    this.data.apps = this.data.apps.map((x) =>
      x.status === "DEPLOYING"
        ? {
            ...x,
            status: "STOPPED",
            logs: [...x.logs, "[演示] 会话结束，模拟任务已停止"],
          }
        : x,
    );
    this.emit();
  }
  dispose() {
    this.endSession();
    this.listeners.clear();
  }
}
export function filesInDirectory(
  files: FileRecord[],
  parent: string,
  query: string,
) {
  const q = query.trim().toLocaleLowerCase();
  return files
    .filter((x) =>
      q ? x.name.toLocaleLowerCase().includes(q) : x.parent === parent,
    )
    .sort((a, b) =>
      a.kind === b.kind
        ? a.name.localeCompare(b.name, "zh-CN")
        : a.kind === "folder"
          ? -1
          : 1,
    );
}
