export type Product = "zuo" | "cun" | "hy2";
export type Scenario = "normal" | "slow" | "error" | "empty";
export type AppStatus = "RUNNING" | "STOPPED" | "FAILED" | "DEPLOYING";
export interface AppRecord {
  id: string;
  name: string;
  description: string;
  siteId: string;
  environment: "DEV" | "TEST" | "PROD";
  port: number;
  artifactSha256?: string;
  site: string;
  image: string;
  status: AppStatus;
  domain: string;
  cpu: string;
  memory: string;
  version: string;
  updated: string;
  deploymentStep: number;
  logs: string[];
}
export interface FileRecord {
  id: string;
  name: string;
  parent: string;
  kind: "file" | "folder";
  size: number;
  node: string;
  updated: string;
}
export interface Credential {
  id: string;
  name: string;
  kind: "credential" | "api-key";
  enabled: boolean;
  created: string;
  updated: string;
}
export interface Transfer {
  id: string;
  name: string;
  parent: string;
  size: number;
  progress: number;
  status: "running" | "paused" | "done" | "cancelled" | "error";
  node: string;
  direction?: "upload" | "download";
}
export interface Resources {
  sites: SiteRecord[];
  nodes: NodeRecord[];
  shares: ShareRecord[];
  apps: AppRecord[];
  files: FileRecord[];
  credentials: Credential[];
}
export type Resource = keyof Resources;
export const nowLabel = () =>
  new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const i = Math.min(3, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(bytes / 1024 ** i < 10 ? 1 : 0)} ${["B", "KiB", "MiB", "GiB"][i]}`;
}
export const statusText: Record<AppStatus, string> = {
  RUNNING: "运行中",
  STOPPED: "已停止",
  FAILED: "部署失败",
  DEPLOYING: "部署中",
};

export interface SiteRecord {
  id: string;
  name: string;
  region: string;
  instance: string;
  runtime: "CONTAINER" | "HOST" | "";
  status:
    "ALLOCATABLE" | "ISOLATION_LIMITED" | "DISCOVERED" | "OFFLINE" | "DRAINING";
  trusted: boolean;
  cpu: number;
  cpuUsed: number;
  memory: number;
  memoryUsed: number;
  heartbeat: string;
}
export interface NodeRecord {
  id: string;
  name: string;
  region: string;
  online: boolean;
  enabled: boolean;
  capacity: number;
  used: number;
  files: number;
  url: string;
}
export interface ShareRecord {
  id: string;
  fileId: string;
  name: string;
  expires: string;
  enabled: boolean;
}
export interface AppDraft {
  name: string;
  siteId: string;
  environment: "DEV" | "TEST" | "PROD";
  image: string;
  artifactSha256: string;
  port: number;
  cpu: number;
  memory: number;
}
export const siteStatusText: Record<SiteRecord["status"], string> = {
  ALLOCATABLE: "可调度",
  ISOLATION_LIMITED: "隔离受限",
  DISCOVERED: "待接入",
  OFFLINE: "离线",
  DRAINING: "排水中",
};
