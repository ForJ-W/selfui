import type { ComponentProps, ReactNode } from "react";
import { ActionMenu, Button, cn, type ActionMenuItem } from "@selfui/core";
import { ChevronDown, Folder, GitFork, Laptop, ListChecks, Plus, ShieldAlert, ShieldCheck } from "lucide-react";

export type ChatComposerMenuProps = Omit<
  ComponentProps<typeof ActionMenu>,
  "trigger" | "triggerProps" | "side" | "modal"
> & {
  icon?: ReactNode;
  summary?: ReactNode;
  showChevron?: boolean;
  tone?: "default" | "warning";
  disabled?: boolean;
};

/** One toolbar treatment for context, settings and secondary composer menus. */
export function ChatComposerMenu({
  icon,
  summary,
  showChevron = true,
  tone = "default",
  disabled,
  ...props
}: ChatComposerMenuProps) {
  const hasSummary = summary != null && summary !== false;
  return (
    <ActionMenu
      {...props}
      modal={false}
      side="top"
      triggerProps={{
        size: hasSummary ? "small" : "icon",
        disabled,
        title: props.label,
        className: cn(
          "sf-chat-composer-control",
          icon && "sf-chat-composer-control-with-icon",
          tone === "warning" && "sf-chat-composer-control-warning",
        ),
      }}
      trigger={
        <>
          {icon}
          {hasSummary && (
            <>
              <span className="sf-chat-composer-control-summary">
                {summary}
              </span>
              {showChevron && (
                <ChevronDown
                  className="sf-chat-composer-control-chevron"
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </>
      }
    />
  );
}

export type ChatComposerChoice = {
  value: string;
  label: string;
  disabled?: boolean;
};

const optionIcons = {
  project: Folder,
  local: Laptop,
  worktree: GitFork,
  restricted: ShieldCheck,
  "full-access": ShieldAlert,
};

/** Shared radio picker for context and permission choices. The host authorizes each choice. */
export function ChatComposerSelect({
  label,
  kind,
  value,
  options,
  onValueChange,
  summary,
  description,
  showChevron,
  disabled,
}: {
  label: string;
  kind: keyof typeof optionIcons;
  value: string;
  options: readonly ChatComposerChoice[];
  onValueChange: (value: string) => void;
  summary?: ReactNode;
  description?: string;
  showChevron?: boolean;
  disabled?: boolean;
}) {
  const Icon = optionIcons[kind];
  const items: ActionMenuItem[] = [];
  if (description) items.push({ kind: "label", label: description });
  items.push({ kind: "radio-group", label, value, options, onValueChange });
  return (
    <ChatComposerMenu
      label={label}
      icon={<Icon aria-hidden="true" />}
      align="start"
      summary={summary ?? options.find((option) => option.value === value)?.label ?? value}
      tone={kind === "full-access" ? "warning" : "default"}
      showChevron={showChevron}
      disabled={disabled || !options.length}
      items={items}
    />
  );
}

export function ChatComposerAttachmentsMenu({
  onChooseFiles,
  items = [],
  disabled,
}: {
  onChooseFiles: () => void;
  items?: readonly ActionMenuItem[];
  disabled?: boolean;
}) {
  return (
    <ChatComposerMenu
      label="添加上下文和附件"
      icon={<Plus aria-hidden="true" />}
      align="start"
      disabled={disabled}
      items={[{ label: "添加文件或图片", onSelect: onChooseFiles }, ...items]}
    />
  );
}

export function ChatComposerPlanButton({ active, onActiveChange }: { active: boolean; onActiveChange: (active: boolean) => void }) {
  return active ? (
    <Button size="icon" variant="ghost" aria-label="计划" aria-pressed="true" title="关闭计划模式" onClick={() => onActiveChange(false)}>
      <ListChecks aria-hidden="true" />
    </Button>
  ) : null;
}

/** The model and effort are host-supplied; opening or selecting never submits a draft. */
export function ChatComposerModelPicker({
  models,
  efforts,
  model,
  effort,
  onModelChange,
  onEffortChange,
  label = "模型和推理强度",
  modelLabel = "选择模型",
  effortLabel = "推理强度",
  contextUsage,
  disabled,
}: {
  models: readonly ChatComposerChoice[];
  efforts: readonly ChatComposerChoice[];
  model: string;
  effort: string;
  onModelChange: (model: string) => void;
  onEffortChange: (effort: string) => void;
  label?: string;
  modelLabel?: string;
  effortLabel?: string;
  /** Host-supplied used and available context, in the same units. */
  contextUsage?: { used: number; limit: number; label?: string };
  disabled?: boolean;
}) {
  const modelName =
    models.find((choice) => choice.value === model)?.label ?? model;
  const effortName =
    efforts.find((choice) => choice.value === effort)?.label ?? effort;
  const items: ActionMenuItem[] = [];
  if (efforts.length)
    items.push(
      { kind: "label", label: effortLabel },
      {
        kind: "radio-group",
        label: effortLabel,
        value: effort,
        options: efforts,
        onValueChange: onEffortChange,
      },
    );
  if (models.length) {
    if (items.length) items.push({ kind: "separator" });
    items.push({
      kind: "submenu",
      label: modelLabel,
      items: [
        {
          kind: "radio-group",
          label: modelLabel,
          value: model,
          options: models,
          onValueChange: onModelChange,
        },
      ],
    });
  }
  const usage =
    contextUsage &&
    Number.isFinite(contextUsage.used) &&
    contextUsage.used >= 0 &&
    Number.isFinite(contextUsage.limit) &&
    contextUsage.limit > 0
      ? Math.min(1, contextUsage.used / contextUsage.limit) * 100
      : undefined;
  const usageLabel =
    usage === undefined
      ? undefined
      : `${contextUsage?.label ?? "上下文用量"}：${Math.round(usage)}%`;
  return (
    <>
      {contextUsage && usage !== undefined && (
        <span
          className="sf-chat-composer-context-meter"
          role="img"
          aria-label={usageLabel}
          title={`${usageLabel}（${contextUsage.used.toLocaleString()} / ${contextUsage.limit.toLocaleString()}）`}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="5.5" opacity="0.22" />
            {usage > 0 && (
              <circle
                cx="8"
                cy="8"
                r="5.5"
                pathLength="100"
                strokeDasharray={`${usage} 100`}
                transform="rotate(-90 8 8)"
              />
            )}
          </svg>
        </span>
      )}
      <ChatComposerMenu
        label={[label, modelName, effortName].filter(Boolean).join("，")}
        disabled={disabled || items.length === 0}
        summary={
          <>
            {modelName}
            {effortName && (
              <span className="sf-chat-composer-model-detail">
                {" "}
                {effortName}
              </span>
            )}
          </>
        }
        items={items}
      />
    </>
  );
}
