import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Button, CopyValue, Dialog, ScrollArea, Select, Tabs } from "@selfui/core";
import { FileCode2, X } from "lucide-react";
import { ChatArtifactPanel } from "./chat";
import {
  ChatDiffCounts,
  ChatFileDiff,
  type ChatDiffLine,
} from "./chat-activity";

export type ChatReviewFile = {
  path: string;
  lines: readonly ChatDiffLine[];
  source?: string;
};

export function ChatChangeSummary({
  files,
  label = `${files.length} 个文件已更改`,
  onOpenFile,
  action,
  onReview,
  showCounts = true,
}: {
  files: readonly ChatReviewFile[];
  label?: ReactNode;
  onOpenFile?: (path: string) => void;
  action?: ReactNode;
  onReview?: () => void;
  showCounts?: boolean;
}) {
  if (!files.length) return null;
  const headerAction = action ?? (onReview && (
    <Button size="small" variant="ghost" onClick={onReview}>查看更改</Button>
  ));
  return (
    <section className="sf-chat-changes" aria-label="文件更改">
      <header className="sf-chat-changes-header">
        <span className="sf-chat-changes-label">{label}</span>
        {headerAction && <div className="sf-chat-changes-action">{headerAction}</div>}
      </header>
      <ScrollArea
        className="sf-chat-changes-list"
        role="region"
        aria-label="更改文件列表"
        tabIndex={onOpenFile ? -1 : 0}
      >
        <ul>
          {files.map(({ path, lines }) => {
            const parts = path.split(/[\\/]/u);
            const name = parts.pop() || path;
            const directory = parts.join("/");
            const fileLabel = (
              <>
                <FileCode2 aria-hidden="true" />
                <span className="sf-chat-change-file">
                  <span className="sf-chat-change-name">{name}</span>
                  {directory && (
                    <span className="sf-chat-change-directory">{directory}</span>
                  )}
                </span>
                {showCounts && lines.length > 0 && <ChatDiffCounts lines={lines} />}
              </>
            );
            return (
              <li key={path}>
                {onOpenFile ? (
                  <button
                    type="button"
                    className="sf-chat-change-row"
                    aria-label={path}
                    title={path}
                    onClick={() => onOpenFile(path)}
                  >
                    {fileLabel}
                  </button>
                ) : (
                  <span className="sf-chat-change-row" title={path}>
                    {fileLabel}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </ScrollArea>
    </section>
  );
}

// Keep this threshold aligned with the agent workspace layout in chat-activity.css.
const dockQuery = "(min-width: 1024px)";
function subscribeToDockSize(notify: () => void) {
  const media = window.matchMedia?.(dockQuery);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
const canDock = () => window.matchMedia?.(dockQuery).matches ?? false;
const cannotDock = () => false;

type ReviewProps = {
  file: ChatReviewFile;
  onClose: () => void;
  dock?: boolean;
  files?: readonly ChatReviewFile[];
  onSelectFile?: (path: string) => void;
};
function FileReview({
  file,
  onClose,
  dock = false,
  files,
  onSelectFile,
}: ReviewProps) {
  const wide = useSyncExternalStore(subscribeToDockSize, canDock, cannotDock);
  const [mode, setMode] = useState("diff");
  const hasPatch = file.lines.length > 0;
  const showSource =
    file.source !== undefined && (mode === "file" || !hasPatch);
  const label = `文件审阅：${file.path}`;
  const text = showSource
    ? (file.source ?? "")
    : file.lines
        .map(
          ({ kind, text }) =>
            `${kind === "add" ? "+" : kind === "remove" ? "-" : " "}${text}`,
        )
        .join("\n");
  const unavailable = !hasPatch && file.source === undefined;
  const empty = showSource && file.source === "";
  const contents =
    unavailable || empty ? (
      <div className="sf-chat-review-empty" role="status">
        <FileCode2 aria-hidden="true" />
        <p>{empty ? "此文件为空" : "暂无可预览的内容"}</p>
        {unavailable && <span>尚未提供文件内容或差异。</span>}
      </div>
    ) : showSource ? (
      <ScrollArea
        axis="both"
        className="sf-chat-review-source"
        aria-label="文件内容"
      >
        <pre>
          <code>{file.source}</code>
        </pre>
      </ScrollArea>
    ) : (
      <ChatFileDiff
        filename={file.path}
        lines={file.lines}
        showHeader={false}
      />
    );
  const tools = !unavailable && (
    <div
      className="sf-chat-review-tools"
      role="group"
      aria-label="文件审阅操作"
    >
      {hasPatch && <ChatDiffCounts lines={file.lines} />}
      <CopyValue
        value={text}
        label={showSource ? "复制文件内容" : "复制文件差异"}
        display="action"
      />
    </div>
  );
  const body = (
    <div className="sf-chat-review-content">
      {files &&
        files.length > 1 &&
        onSelectFile &&
        files.some((item) => item.path === file.path) && (
          <Select
            aria-label="选择审阅文件"
            size="small"
            value={file.path}
            onValueChange={(path) => {
              if (files.some((item) => item.path === path)) onSelectFile(path);
            }}
          >
            {files.map((item) => (
              <option key={item.path} value={item.path}>
                {item.path}
              </option>
            ))}
          </Select>
        )}
      {file.source !== undefined && hasPatch ? (
        <div className="sf-chat-review-tabs">
          <Tabs
            aria-label="文件预览模式"
            size="small"
            actions={tools}
            value={mode}
            onValueChange={setMode}
            tabs={[
              { value: "diff", label: "差异" },
              { value: "file", label: "文件" },
            ]}
          >
            {contents}
          </Tabs>
        </div>
      ) : (
        <>
          {tools && <div className="sf-chat-review-toolbar">{tools}</div>}
          <div className="sf-chat-review-body">{contents}</div>
        </>
      )}
    </div>
  );
  if (dock && wide) {
    return (
      <ChatArtifactPanel
        className="sf-chat-review-panel"
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented) {
            event.stopPropagation();
            onClose();
          }
        }}
      >
        <header>
          <FileCode2 aria-hidden="true" />
          <h2 title={file.path}>{file.path}</h2>
          <Button
            size="icon"
            variant="ghost"
            aria-label="关闭文件审阅"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </header>
        {body}
      </ChatArtifactPanel>
    );
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={label}
      className="sf-chat-review-dialog"
    >
      {body}
    </Dialog>
  );
}

/** Renders a supplied patch/source as text; never opens a path or writes a file. */
export function ChatFileReview({
  file,
  ...props
}: Omit<ReviewProps, "file"> & { file: ChatReviewFile | null }) {
  return file ? <FileReview key={file.path} file={file} {...props} /> : null;
}
