import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Archive,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  File,
  FileCode2,
  FileImage,
  FileText,
  FolderInput,
  Download,
  Grid2X2,
  List,
  Link2,
  Folder,
  FolderOpen,
  HardDrive,
  Info,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  SearchX,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import {
  ActionMenu,
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
  Field,
  Input,
  KeyValue,
  PageHeader,
  SearchField,
  Select,
  Toolbar,
  useToast,
  type Tone,
} from "@selfui/core";
import {
  useDemo,
  useDemoList,
  useRefresh,
  useTransfers,
} from "../../data/context";
import { filesInDirectory } from "../../data/demo-repository";
import { formatSize, type FileRecord, type Transfer } from "../../data/types";
import { QueryBoundary, useParamsState } from "../../shared";
function FileIcon({ file }: { file: Pick<FileRecord, "kind" | "name"> }) {
  if (file.kind === "folder") return <Folder />;
  if (/\.(png|jpe?g|svg|webp)$/i.test(file.name)) return <FileImage />;
  if (/\.(zip|gz|tar)$/i.test(file.name)) return <Archive />;
  if (/\.(ya?ml|json)$/i.test(file.name)) return <FileCode2 />;
  return <FileText />;
}
function category(file: FileRecord) {
  if (file.kind === "folder") return "folder";
  if (/\.(png|jpe?g|svg|webp)$/i.test(file.name)) return "image";
  if (/\.(zip|gz|tar)$/i.test(file.name)) return "archive";
  return "document";
}
function useCompactDetails() {
  const [compact, setCompact] = useState(
    () => matchMedia("(max-width: 1199px)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(max-width: 1199px)");
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return compact;
}
const sampleText: Record<string, string> = {
  "file-release":
    "# 工作记录\n\n## 09 / 28\n- 确认文件归档目录\n- 整理评审材料\n- 核对存储节点容量\n\n## 待处理\n- 归档过期分享链接",
  "file-config":
    "service:\n  name: docs\n  port: 8080\n  environment: production\n\nresources:\n  cpu: 1000\n  memory: 512",
  "file-plan":
    "# 项目计划\n\n1. 需求确认\n2. 交互评审\n3. 接口联调\n4. 发布验收",
};
function FileDetails({
  file,
  onDownload,
  onShare,
  onMove,
}: {
  file: FileRecord;
  onDownload: () => void;
  onShare: () => void;
  onMove: () => void;
}) {
  const text = sampleText[file.id];
  return (
    <div className="file-inspector-content">
      <div className={`document-preview ${text ? "has-text" : ""}`}>
        {text ? (
          <>
            <span className="preview-content-label">示例内容</span>
            <pre
              tabIndex={0}
              role="region"
              aria-label={`${file.name} 内容预览`}
            >
              {text}
            </pre>
          </>
        ) : (
          <>
            <FileIcon file={file} />
            <span>{file.name.split(".").pop()?.toUpperCase()}</span>
          </>
        )}
      </div>
      <h3 className="inspector-name">{file.name}</h3>
      <div className="inspector-actions">
        <Button variant="primary" onClick={onDownload}>
          <Download />
          模拟下载
        </Button>
        <Button onClick={onShare}>
          <Link2 />
          分享
        </Button>
      </div>
      <KeyValue
        items={[
          { label: "大小", value: formatSize(file.size) },
          { label: "位置", value: file.parent || "全部文件" },
          { label: "存储节点", value: file.node },
          { label: "修改时间", value: file.updated },
        ]}
      />
      <Button variant="ghost" onClick={onMove}>
        <FolderInput />
        移动到
      </Button>
    </div>
  );
}
export function FilesPage() {
  const query = useDemoList("files"),
    refresh = useRefresh("files"),
    { scenario, repository } = useDemo(),
    toast = useToast(),
    navigate = useNavigate(),
    compact = useCompactDetails();
  const { params, setParam, setValues } = useParamsState(),
    parent = params.get("path") || "",
    q = params.get("q") || "",
    kind = params.get("type") || "all",
    view = params.get("view") || "list",
    sort = params.get("sort") || "name";
  const files = query.data || [],
    rows = filesInDirectory(files, parent, q)
      .filter((f) => kind === "all" || category(f) === kind)
      .sort((a, b) =>
        a.kind !== b.kind
          ? a.kind === "folder"
            ? -1
            : 1
          : sort === "size"
            ? b.size - a.size
            : sort === "updated"
              ? b.updated.localeCompare(a.updated)
              : a.name.localeCompare(b.name, "zh-CN"),
      ),
    selectable = rows.filter((f) => f.kind === "file");
  const [selected, setSelected] = useState<Set<string>>(new Set()),
    [rename, setRename] = useState<FileRecord | null>(null),
    [deletion, setDeletion] = useState<string[]>([]),
    [moving, setMoving] = useState<string[]>([]),
    [sharing, setSharing] = useState<FileRecord | null>(null);
  useEffect(() => setSelected(new Set()), [parent, q, kind]);
  const selectedIds = [...selected].filter((id) =>
      selectable.some((f) => f.id === id),
    ),
    detail = files.find(
      (x) => x.id === params.get("detail") && x.kind === "file",
    ),
    transfers = useTransfers(),
    unfinished = transfers.filter((t) =>
      ["running", "paused", "error"].includes(t.status),
    );
  function openFolder(file: FileRecord) {
    setValues(
      {
        path: [file.parent, file.name].filter(Boolean).join("/"),
        q: "",
        detail: "",
        type: "all",
      },
      false,
    );
  }
  function download(file: FileRecord) {
    repository.downloadFile(file.id);
    toast("已加入模拟下载队列");
  }
  const menu = (file: FileRecord) => (
    <ActionMenu
      label={`${file.name}的更多操作`}
      trigger={<MoreHorizontal />}
      items={[
        {
          label: "查看详情",
          icon: <Info />,
          onSelect: () => setParam("detail", file.id, false),
        },
        {
          label: "模拟下载",
          icon: <Download />,
          onSelect: () => download(file),
          disabled: scenario !== "normal",
        },
        {
          label: "分享",
          icon: <Link2 />,
          onSelect: () => setSharing(file),
          disabled: scenario !== "normal",
        },
        {
          label: "移动到",
          icon: <FolderInput />,
          onSelect: () => setMoving([file.id]),
          disabled: scenario !== "normal",
        },
        {
          label: "重命名",
          icon: <Pencil />,
          onSelect: () => setRename(file),
          disabled: scenario !== "normal",
        },
        {
          label: "删除",
          icon: <Trash2 />,
          danger: true,
          onSelect: () => setDeletion([file.id]),
          disabled: scenario !== "normal",
        },
      ]}
    />
  );
  const checkbox = (file: FileRecord) =>
    file.kind === "file" ? (
      <Checkbox
        label={`选择 ${file.name}`}
        checked={selectedIds.includes(file.id)}
        onChange={(e) =>
          setSelected((previous) => {
            const next = new Set(previous);
            if (e.target.checked) next.add(file.id);
            else next.delete(file.id);
            return next;
          })
        }
      />
    ) : (
      <span className="checkbox-placeholder" />
    );
  const nameButton = (file: FileRecord) => (
    <button
      className="resource-name file-name"
      aria-label={`${file.kind === "folder" ? "打开" : "查看"} ${file.name}`}
      onClick={() =>
        file.kind === "folder"
          ? openFolder(file)
          : setParam("detail", file.id, false)
      }
    >
      <span
        className={`resource-icon ${file.kind === "folder" ? "icon-folder" : category(file) === "image" ? "icon-image" : "icon-file"}`}
      >
        <FileIcon file={file} />
      </span>
      <span>
        <strong title={file.name}>{file.name}</strong>
        <small className="mobile-only">
          {file.kind === "folder" ? "文件夹" : formatSize(file.size)}
        </small>
        {q && file.parent && <small>{file.parent}</small>}
      </span>
    </button>
  );
  const detailContent = detail && (
    <FileDetails
      file={detail}
      onDownload={() => download(detail)}
      onShare={() => setSharing(detail)}
      onMove={() => setMoving([detail.id])}
    />
  );
  return (
    <>
      <PageHeader
        title="全部文件"
        actions={
          <Button
            variant="primary"
            disabled={scenario !== "normal"}
            onClick={() => setParam("upload", "1", false)}
          >
            <Upload />
            上传文件
          </Button>
        }
      />
      <div className="file-type-tabs" aria-label="文件类型">
        {[
          ["all", "全部"],
          ["document", "文档"],
          ["image", "图片"],
          ["archive", "压缩包"],
        ].map(([value, label]) => (
          <button
            key={value}
            className={kind === value ? "active" : ""}
            aria-pressed={kind === value}
            onClick={() => setParam("type", value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className={`explorer-layout ${detail && !compact ? "with-details" : ""}`}
      >
        <section className="surface file-surface">
          <div className="file-pathbar">
            <nav className="breadcrumbs" aria-label="文件路径">
              <button
                onClick={() =>
                  setValues({ path: "", q: "", detail: "" }, false)
                }
              >
                <FolderOpen />
                全部文件
              </button>
              {parent
                .split("/")
                .filter(Boolean)
                .map((segment, i) => (
                  <span key={i}>
                    <ChevronRight />
                    <button
                      onClick={() =>
                        setValues(
                          {
                            path: parent
                              .split("/")
                              .slice(0, i + 1)
                              .join("/"),
                            q: "",
                            detail: "",
                          },
                          false,
                        )
                      }
                    >
                      {segment}
                    </button>
                  </span>
                ))}
            </nav>
          </div>
          <Toolbar>
            <SearchField
              label="搜索文件"
              placeholder="搜索全部文件"
              value={q}
              onChange={(v) => setParam("q", v)}
            />
            <Select
              aria-label="文件排序"
              value={sort}
              onValueChange={(value) => setParam("sort", value)}
            >
              <option value="name">按名称</option>
              <option value="updated">最近修改</option>
              <option value="size">文件大小</option>
            </Select>
            <div className="view-toggle" aria-label="视图">
              <Button
                variant="ghost"
                size="icon"
                aria-label="列表视图"
                aria-pressed={view === "list"}
                onClick={() => setParam("view", "list")}
              >
                <List />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="网格视图"
                aria-pressed={view === "grid"}
                onClick={() => setParam("view", "grid")}
              >
                <Grid2X2 />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="刷新文件"
              busy={query.isFetching}
              onClick={refresh}
            >
              <RefreshCw />
            </Button>
          </Toolbar>
          {selectedIds.length > 0 && (
            <div className="bulk-bar">
              <span>
                已选 <strong>{selectedIds.length}</strong> 项
              </span>
              <Button
                variant="ghost"
                size="small"
                disabled={scenario !== "normal"}
                onClick={() => setMoving(selectedIds)}
              >
                <FolderInput />
                移动
              </Button>
              <Button
                variant="danger"
                size="small"
                disabled={scenario !== "normal"}
                onClick={() => setDeletion(selectedIds)}
              >
                <Trash2 />
                删除
              </Button>
              <Button
                variant="ghost"
                size="small"
                onClick={() => setSelected(new Set())}
              >
                取消
              </Button>
            </div>
          )}
          <QueryBoundary
            pending={query.isPending}
            error={query.error}
            retry={refresh}
          >
            {rows.length ? (
              view === "grid" ? (
                <div className="files-grid">
                  {rows.map((file) => (
                    <div
                      className={`file-tile ${selectedIds.includes(file.id) ? "selected" : ""}`}
                      key={file.id}
                    >
                      <div className="file-tile-top">
                        {checkbox(file)}
                        {file.kind === "file" && menu(file)}
                      </div>
                      {nameButton(file)}
                      <span className="tile-meta">
                        {file.kind === "folder"
                          ? `${files.filter((f) => f.parent === [file.parent, file.name].filter(Boolean).join("/")).length} 项`
                          : formatSize(file.size)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="resource-list">
                  <div className="resource-header file-columns">
                    <Checkbox
                      label="选择当前列表所有文件"
                      checked={
                        !!selectable.length &&
                        selectedIds.length === selectable.length
                      }
                      indeterminate={
                        !!selectedIds.length &&
                        selectedIds.length < selectable.length
                      }
                      disabled={!selectable.length}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? new Set(selectable.map((x) => x.id))
                            : new Set(),
                        )
                      }
                    />
                    <span>名称</span>
                    <span>大小</span>
                    <span>存储节点</span>
                    <span>修改时间</span>
                    <span />
                  </div>
                  {rows.map((file) => (
                    <div
                      key={file.id}
                      className={`resource-row file-columns ${selectedIds.includes(file.id) || detail?.id === file.id ? "selected" : ""}`}
                    >
                      {checkbox(file)}
                      {nameButton(file)}
                      <span className="desktop-only row-subtle mono">
                        {file.kind === "folder" ? "—" : formatSize(file.size)}
                      </span>
                      <span className="desktop-only row-subtle">
                        {file.node}
                      </span>
                      <span className="desktop-only row-subtle mono">
                        {file.updated}
                      </span>
                      {file.kind === "file" ? (
                        menu(file)
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`进入 ${file.name}`}
                          onClick={() => openFolder(file)}
                        >
                          <ChevronRight />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : (
              <EmptyState
                title={q || kind !== "all" ? "没有匹配的文件" : "目录为空"}
                action={
                  q || kind !== "all" ? (
                    <Button onClick={() => setValues({ q: "", type: "all" })}>
                      清除筛选
                    </Button>
                  ) : undefined
                }
              />
            )}
          </QueryBoundary>
          <div className="list-footer">
            <span>
              {rows.length} 项 ·{" "}
              {formatSize(selectable.reduce((sum, f) => sum + f.size, 0))}
            </span>
          </div>
        </section>
        {detail && !compact && (
          <aside className="surface file-inspector" aria-label="文件详情">
            <header>
              <strong>详细信息</strong>
              <Button
                variant="ghost"
                size="icon"
                aria-label="关闭文件详情"
                onClick={() => setParam("detail", "", false)}
              >
                <X />
              </Button>
            </header>
            {detailContent}
          </aside>
        )}
      </div>
      {unfinished.length > 0 && (
        <button
          className="transfer-peek"
          onClick={() => navigate("/cun/transfers")}
        >
          <span className="resource-icon icon-accent">
            <UploadCloud />
          </span>
          <span>
            <strong>
              {unfinished.filter((t) => t.status === "running").length} 个传输中{" "}
              <span>
                · {unfinished.filter((t) => t.status === "paused").length}{" "}
                个暂停
              </span>
            </strong>
            <small>
              {unfinished.filter((t) => t.status === "error").length} 个失败
            </small>
          </span>
          <ArrowRight />
        </button>
      )}
      <UploadDialog
        open={params.get("upload") === "1"}
        parent={parent}
        onOpenChange={(v) => {
          if (!v) setParam("upload", "", false);
        }}
      />
      <RenameDialog file={rename} onClose={() => setRename(null)} />
      <MoveDialog
        ids={moving}
        onClose={() => setMoving([])}
        onMoved={() => {
          setSelected(new Set());
          setParam("detail", "", false);
        }}
      />
      <ShareDialog file={sharing} onClose={() => setSharing(null)} />
      <ConfirmDialog
        open={deletion.length > 0}
        onOpenChange={(v) => {
          if (!v) setDeletion([]);
        }}
        title={`删除 ${deletion.length} 个文件`}
        description="文件及其分享链接将失效。此操作不可恢复。"
        confirmLabel="删除示例记录"
        onConfirm={async () => {
          await repository.deleteFiles(deletion);
          setSelected(new Set());
          if (deletion.includes(params.get("detail") || ""))
            setParam("detail", "", false);
          toast("已删除");
        }}
      />
      <Dialog
        open={compact && !!detail}
        onOpenChange={(v) => {
          if (!v) setParam("detail", "", false);
        }}
        title="文件详情"
        size="sheet"
      >
        {detailContent}
      </Dialog>
    </>
  );
}
function MoveDialog({
  ids,
  onClose,
  onMoved,
}: {
  ids: string[];
  onClose: () => void;
  onMoved: () => void;
}) {
  const { repository } = useDemo(),
    files = useDemoList("files"),
    [destination, setDestination] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    toast = useToast();
  useEffect(() => {
    if (ids.length) {
      setError("");
      setDestination("");
    }
  }, [ids]);
  return (
    <Dialog
      open={!!ids.length}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      title={`移动 ${ids.length} 个文件`}
      busy={busy}
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button
            variant="primary"
            busy={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                await repository.moveFiles(ids, destination);
                onClose();
                onMoved();
                toast("已移动");
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            移动到这里
          </Button>
        </>
      }
    >
      <div className="destination-folders" role="group" aria-label="目标目录">
        {[
          "",
          ...(files.data || [])
            .filter((f) => f.kind === "folder")
            .map((f) => [f.parent, f.name].filter(Boolean).join("/")),
        ].map((path) => (
          <button
            key={path}
            aria-pressed={destination === path}
            className={destination === path ? "active" : ""}
            onClick={() => setDestination(path)}
          >
            <Folder />
            {path || "全部文件"}
            {destination === path && <Check />}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="ui-field-error">
          {error}
        </p>
      )}
    </Dialog>
  );
}
function ShareDialog({
  file,
  onClose,
}: {
  file: FileRecord | null;
  onClose: () => void;
}) {
  const { repository } = useDemo(),
    [days, setDays] = useState(7),
    [url, setUrl] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    setUrl("");
    setError("");
    setDays(7);
  }, [file?.id]);
  return (
    <Dialog
      open={!!file}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      title="分享文件"
      description="示例链接，不授予真实访问权限。"
      busy={busy}
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            {url ? "完成" : "取消"}
          </Button>
          {!url && (
            <Button
              variant="primary"
              busy={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  if (file) setUrl(await repository.shareFile(file.id, days));
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              生成示例链接
            </Button>
          )}
        </>
      }
    >
      <div className="form-stack">
        <strong className="break-name">{file?.name}</strong>
        {url ? (
          <CopyValue value={url} />
        ) : (
          <Field htmlFor="share-duration" label="有效期">
            <Select
              id="share-duration"
              value={days}
              onValueChange={(value) => setDays(Number(value))}
            >
              <option value={1}>1 天</option>
              <option value={7}>7 天</option>
              <option value={30}>30 天</option>
            </Select>
          </Field>
        )}
        {error && (
          <p className="ui-field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
const renameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "请输入文件名")
    .max(120, "名称最多 120 个字符")
    .refine((value) => !/[\\/]/.test(value), "名称不能包含路径分隔符"),
});
function RenameDialog({
  file,
  onClose,
}: {
  file: FileRecord | null;
  onClose: () => void;
}) {
  const { repository } = useDemo(),
    toast = useToast();
  const form = useForm<z.infer<typeof renameSchema>>({
    resolver: zodResolver(renameSchema),
    defaultValues: { name: "" },
  });
  useEffect(() => {
    form.reset({ name: file?.name || "" });
  }, [file, form]);
  return (
    <Dialog
      open={!!file}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      title="重命名"
      busy={form.formState.isSubmitting}
      footer={
        <>
          <Button disabled={form.formState.isSubmitting} onClick={onClose}>
            取消
          </Button>
          <Button
            form="rename-form"
            type="submit"
            variant="primary"
            busy={form.formState.isSubmitting}
          >
            保存名称
          </Button>
        </>
      }
    >
      <form
        id="rename-form"
        className="form-stack"
        onSubmit={form.handleSubmit(async (values) => {
          try {
            if (file) await repository.renameFile(file.id, values.name);
            onClose();
            toast("已重命名");
          } catch (e) {
            form.setError("root", { message: (e as Error).message });
          }
        })}
      >
        <Field
          htmlFor="rename-name"
          label="文件名"
          error={form.formState.errors.name?.message}
        >
          <Input
            id="rename-name"
            {...form.register("name")}
            aria-invalid={!!form.formState.errors.name}
            aria-describedby={
              form.formState.errors.name ? "rename-name-error" : undefined
            }
          />
        </Field>
        {form.formState.errors.root && (
          <p role="alert" className="ui-field-error">
            {form.formState.errors.root.message}
          </p>
        )}
      </form>
    </Dialog>
  );
}
function UploadDialog({
  open,
  onOpenChange,
  parent,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parent: string;
}) {
  const { repository } = useDemo(),
    toast = useToast();
  const nodes = useDemoList("nodes");
  const [nodeId, setNodeId] = useState(""),
    [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<{ name: string; size: number }[]>([]),
    [fail, setFail] = useState(false),
    [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (open) {
      setFiles([]);
      setFail(false);
      setNodeId("");
      setError("");
    }
  }, [open]);
  const append = (selected: FileList | null) => {
    if (selected)
      setFiles((previous) => [
        ...previous,
        ...Array.from(selected)
          .slice(0, 50 - previous.length)
          .map((file) => ({ name: file.name, size: file.size })),
      ]);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="上传文件"
      description="仅模拟队列，不读取或上传文件内容。"
      footer={
        <>
          <span className="small-muted footer-count">
            {files.length} 个文件
          </span>
          <Button onClick={() => onOpenChange(false)}>取消</Button>
          <Button
            variant="primary"
            disabled={!files.length}
            onClick={() => {
              try {
                repository.enqueue(files, parent, fail, nodeId);
                onOpenChange(false);
                toast(`${files.length} 个文件已加入模拟上传队列`);
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            开始模拟上传
          </Button>
        </>
      }
    >
      <div className="form-stack">
        <div className="upload-destination">
          <FolderOpen />
          <span>目标目录</span>
          <strong>{parent || "全部文件"}</strong>
        </div>
        <Field htmlFor="upload-node" label="存储节点">
          <Select id="upload-node" value={nodeId} onValueChange={setNodeId}>
            <option value="">自动选择</option>
            {nodes.data?.map((node) => (
              <option
                key={node.id}
                value={node.id}
                disabled={!node.online || !node.enabled}
              >
                {node.name} ·{" "}
                {node.online && node.enabled
                  ? `${formatSize(node.capacity - node.used)} 可用`
                  : "不可用"}
              </option>
            ))}
          </Select>
        </Field>
        {error && (
          <p className="ui-field-error" role="alert">
            {error}
          </p>
        )}
        <div
          className={`drop-zone ${dragging ? "dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            append(e.dataTransfer.files);
          }}
        >
          <UploadCloud />
          <h3>拖入文件，或从本地选择</h3>
          <p>每次最多 50 个</p>
          <Button onClick={() => input.current?.click()}>选择本地文件</Button>
          <input
            ref={input}
            type="file"
            multiple
            className="sr-only"
            aria-label="选择本地文件元数据"
            onChange={(e) => {
              append(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        <Button
          variant="ghost"
          className="demo-file-button"
          onClick={() =>
            setFiles((previous) =>
              [
                ...previous,
                ...[
                  { name: "sample-report.pdf", size: 2482194 },
                  { name: "design-assets.zip", size: 8271822 },
                ],
              ].slice(0, 50),
            )
          }
        >
          加入两个示例文件
          <ArrowRight />
        </Button>
        {files.length > 0 && (
          <>
            <div className="upload-selection">
              {files.map((file, index) => (
                <div key={index}>
                  <File />
                  <span>
                    {file.name}
                    <small>{formatSize(file.size)}</small>
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`移除 ${file.name}`}
                    onClick={() =>
                      setFiles((previous) =>
                        previous.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <X />
                  </Button>
                </div>
              ))}
            </div>
            <label className="check-text">
              <input
                type="checkbox"
                checked={fail}
                onChange={(e) => setFail(e.target.checked)}
              />
              模拟首个文件失败
            </label>
          </>
        )}
      </div>
    </Dialog>
  );
}
const transferText: Record<Transfer["status"], string> = {
  running: "传输中",
  paused: "已暂停",
  done: "已完成",
  cancelled: "已取消",
  error: "传输失败",
};
const transferTone: Record<Transfer["status"], Tone> = {
  running: "info",
  paused: "warning",
  done: "success",
  cancelled: "neutral",
  error: "danger",
};
export function TransfersPage() {
  const transfers = useTransfers(),
    { repository } = useDemo(),
    navigate = useNavigate();
  const { params, setParam } = useParamsState(),
    filter = params.get("filter") || "all";
  const rows = transfers.filter(
    (x) =>
      filter === "all" ||
      (filter === "active"
        ? x.status === "running" || x.status === "paused"
        : x.status === filter),
  );
  return (
    <>
      <PageHeader
        title="传输队列"
        actions={
          <Button
            variant="primary"
            onClick={() => navigate("/cun/files?upload=1")}
          >
            <Upload />
            添加文件
          </Button>
        }
      />
      <section className="surface">
        <Toolbar>
          <div className="segmented" aria-label="传输筛选">
            {[
              ["all", "全部"],
              ["active", "进行中"],
              ["done", "已完成"],
              ["error", "失败"],
            ].map(([value, label]) => (
              <button
                key={value}
                aria-pressed={filter === value}
                className={filter === value ? "active" : ""}
                onClick={() => setParam("filter", value)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="toolbar-spacer" />
          <Button
            size="small"
            variant="ghost"
            onClick={() => repository.clearCompletedTransfers()}
          >
            清除已完成
          </Button>
        </Toolbar>
        {rows.length ? (
          <div className="transfer-list">
            {rows.map((t) => (
              <div key={t.id} className="transfer-row">
                <span className="resource-icon icon-file">
                  {t.direction === "download" ? <Download /> : <Upload />}
                </span>
                <div className="transfer-main">
                  <div className="transfer-title">
                    <strong>{t.name}</strong>
                    <Badge tone={transferTone[t.status]}>
                      {transferText[t.status]}
                    </Badge>
                  </div>
                  <div
                    className="transfer-progress"
                    role="progressbar"
                    aria-label={`${t.name}的模拟进度`}
                    aria-valuenow={t.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: `${t.progress}%` }} />
                  </div>
                  <div className="transfer-meta">
                    <span>
                      {t.direction === "download" ? "下载" : "上传"} ·{" "}
                      {formatSize(t.size)} · {t.node}
                    </span>
                    <span>
                      {t.status === "error"
                        ? "模拟节点连接失败"
                        : `${t.progress}%`}
                    </span>
                  </div>
                </div>
                <div className="transfer-actions">
                  {t.status === "running" ? (
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`暂停 ${t.name}`}
                      onClick={() => repository.transferAction(t.id, "pause")}
                    >
                      <Pause />
                    </Button>
                  ) : t.status === "paused" || t.status === "error" ? (
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`${t.status === "error" ? "重试" : "继续"} ${t.name}`}
                      onClick={() => repository.transferAction(t.id, "resume")}
                    >
                      {t.status === "error" ? <RefreshCw /> : <Play />}
                    </Button>
                  ) : t.status === "done" ? (
                    <Check className="success-text" />
                  ) : null}
                  {!["done", "cancelled"].includes(t.status) && (
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`取消 ${t.name}的模拟传输`}
                      onClick={() => repository.transferAction(t.id, "cancel")}
                    >
                      <X />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<UploadCloud />}
            title="暂无传输任务"
            action={
              <Button onClick={() => navigate("/cun/files?upload=1")}>
                添加演示文件
                <ArrowRight />
              </Button>
            }
          />
        )}
        <footer className="list-footer">
          <span>{transfers.length} 个任务</span>
        </footer>
      </section>
    </>
  );
}
