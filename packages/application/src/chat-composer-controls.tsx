import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ActionMenu, Button, cn, type ActionMenuItem } from "@selfui/core";
import {
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  GitFork,
  Image as ImageIcon,
  Laptop,
  ListChecks,
  MonitorUp,
  Plus,
  RotateCcw,
  ScanLine,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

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
  description?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
};

/** A model may advertise a different reasoning scale from its neighbours. */
export type ChatComposerModelChoice = ChatComposerChoice & {
  efforts?: readonly ChatComposerChoice[];
  defaultEffort?: string;
};

export type ChatComposerSpeedChoice = ChatComposerChoice;

export type ChatComposerModelPreset = {
  id: string;
  label: string;
  description?: ReactNode;
  trailing?: ReactNode;
  shortcut?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
};

const optionIcons = {
  project: Folder,
  local: Laptop,
  worktree: GitFork,
  restricted: ShieldCheck,
  guardian: Shield,
  "full-access": ShieldAlert,
};

const attachmentMobileMedia = "(max-width: 767px), (pointer: coarse)";
const getMobileAttachmentMenu = () =>
  globalThis.matchMedia?.(attachmentMobileMedia).matches ?? false;
const subscribeMobileAttachmentMenu = (notify: () => void) => {
  const media = globalThis.matchMedia?.(attachmentMobileMedia);
  media?.addEventListener?.("change", notify);
  return () => media?.removeEventListener?.("change", notify);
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
  contentClassName,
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
  contentClassName?: string;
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
      summary={
        summary ??
        options.find((option) => option.value === value)?.label ??
        value
      }
      contentClassName={contentClassName}
      tone={kind === "full-access" ? "warning" : "default"}
      showChevron={showChevron}
      disabled={disabled || !options.length}
      items={items}
    />
  );
}

export function ChatComposerAttachmentsMenu({
  onChoosePhotos,
  onChooseFiles,
  onTakePhoto,
  onChooseFolder,
  onTakeScreenshot,
  onCaptureAppshot,
  onChooseRemoteFiles,
  items = [],
  contentClassName,
  disabled,
}: {
  /** Falls back to the generic file picker for callers not yet separating images. */
  onChoosePhotos?: () => void;
  onChooseFiles: () => void;
  /** Shown first only on narrow or coarse-pointer layouts. */
  onTakePhoto?: () => void;
  /** Native picker belongs to the host; this component only exposes the action. */
  onChooseFolder?: () => void;
  /** Screen capture and appshot permissions remain host-owned. */
  onTakeScreenshot?: () => void;
  onCaptureAppshot?: () => void;
  onChooseRemoteFiles?: () => void;
  items?: readonly ActionMenuItem[];
  contentClassName?: string;
  disabled?: boolean;
}) {
  const mobile = useSyncExternalStore(
    subscribeMobileAttachmentMenu,
    getMobileAttachmentMenu,
    () => false,
  );
  return (
    <ChatComposerMenu
      label="添加上下文和附件"
      icon={<Plus aria-hidden="true" />}
      align="start"
      contentClassName={cn(
        "sf-chat-composer-attachments-menu",
        contentClassName,
      )}
      disabled={disabled}
      items={[
        ...(mobile && onTakePhoto
          ? [
              {
                label: "拍照",
                icon: <Camera aria-hidden="true" />,
                onSelect: onTakePhoto,
              },
            ]
          : []),
        {
          label: "照片",
          icon: <ImageIcon aria-hidden="true" />,
          onSelect: onChoosePhotos ?? onChooseFiles,
        },
        {
          label: "文件",
          icon: <FileText aria-hidden="true" />,
          onSelect: onChooseFiles,
        },
        ...(onChooseFolder
          ? [
              {
                label: "添加文件夹",
                icon: <FolderOpen aria-hidden="true" />,
                onSelect: onChooseFolder,
              },
            ]
          : []),
        ...(onTakeScreenshot
          ? [
              {
                label: "截取屏幕",
                icon: <ScanLine aria-hidden="true" />,
                onSelect: onTakeScreenshot,
              },
            ]
          : []),
        ...(onCaptureAppshot
          ? [
              {
                label: "截取应用窗口",
                icon: <MonitorUp aria-hidden="true" />,
                onSelect: onCaptureAppshot,
              },
            ]
          : []),
        ...(onChooseRemoteFiles
          ? [
              {
                label: "从远程连接添加文件",
                icon: <Server aria-hidden="true" />,
                onSelect: onChooseRemoteFiles,
              },
            ]
          : []),
        ...items,
      ]}
    />
  );
}

export function ChatComposerPlanButton({
  active,
  onActiveChange,
}: {
  active: boolean;
  onActiveChange: (active: boolean) => void;
}) {
  return active ? (
    <Button
      size="icon"
      variant="ghost"
      aria-label="计划"
      aria-pressed="true"
      title="关闭计划模式"
      onClick={() => onActiveChange(false)}
    >
      <ListChecks aria-hidden="true" />
    </Button>
  ) : null;
}

function defaultEffortFor(
  efforts: readonly ChatComposerChoice[],
  preferred?: string,
) {
  const enabled = efforts.filter((choice) => !choice.disabled);
  return (
    enabled.find((choice) => choice.value === preferred)?.value ??
    enabled.find((choice) => choice.value === "medium")?.value ??
    enabled[0]?.value ??
    ""
  );
}

/** The host supplies models, effort and response speed; selecting never submits. */
export function ChatComposerModelPicker({
  models,
  efforts = [],
  model,
  effort = "",
  onModelChange,
  onEffortChange,
  speeds = [],
  speed,
  onSpeedChange,
  speedLabel,
  label = "模型和推理强度",
  modelLabel = "模型",
  effortLabel = "推理强度",
  speedOptionsLabel = "快速模式",
  contextUsage,
  presets = [],
  presetLabel = "最近使用",
  onReset,
  resetLabel = "恢复默认设置",
  disabled,
}: {
  /** Per-model effort choices take precedence over the shared fallback. */
  models: readonly ChatComposerModelChoice[];
  efforts?: readonly ChatComposerChoice[];
  model: string;
  effort?: string;
  onModelChange: (model: string) => void;
  onEffortChange?: (effort: string) => void;
  /** Optional response-speed tiers shown in the model menu header. */
  speeds?: readonly ChatComposerSpeedChoice[];
  speed?: string;
  onSpeedChange?: (speed: string) => void;
  speedLabel?: string;
  label?: string;
  modelLabel?: string;
  effortLabel?: string;
  speedOptionsLabel?: string;
  presets?: readonly ChatComposerModelPreset[];
  presetLabel?: string;
  /** Optional host-owned reset action. The picker never changes defaults itself. */
  onReset?: () => void;
  resetLabel?: string;
  /** Host-supplied used and available context, in the same units. */
  contextUsage?: { used: number; limit: number; label?: string };
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"slider" | "model">("slider");
  const [modelPanelHeight, setModelPanelHeight] = useState<number>();
  const [speedTooltipOpen, setSpeedTooltipOpen] = useState(false);
  const modelPanelRef = useRef<HTMLDivElement>(null);
  const speedButtonRef = useRef<HTMLButtonElement>(null);
  const sliderPointerStartRef = useRef<{
    x: number;
    y: number;
  } | null>(null);
  const speedTooltipId = useId();
  const selectedModel = models.find((choice) => choice.value === model);
  const modelName = selectedModel?.label ?? model;
  const modelEfforts = selectedModel?.efforts ?? efforts;
  const enabledEfforts = modelEfforts.filter((choice) => !choice.disabled);
  const defaultEffort = defaultEffortFor(
    modelEfforts,
    selectedModel?.defaultEffort,
  );
  const selectedEffortValue = modelEfforts.some(
    (choice) => choice.value === effort && !choice.disabled,
  )
    ? effort
    : defaultEffort;
  const effortName =
    modelEfforts.find((choice) => choice.value === selectedEffortValue)
      ?.label ??
    (selectedEffortValue || "默认");
  const currentEffortIndex = enabledEfforts.findIndex(
    (choice) => choice.value === selectedEffortValue,
  );
  const selectedEffortIndex = Math.max(0, currentEffortIndex);
  const selectedEffort = enabledEfforts[selectedEffortIndex];
  const effortSliderMax = Math.max(enabledEfforts.length - 1, 1);
  const effortProgress =
    enabledEfforts.length > 1
      ? (selectedEffortIndex / (enabledEfforts.length - 1)) * 100
      : 100;
  const enabledSpeeds = speeds.filter((choice) => !choice.disabled);
  const currentSpeed =
    speeds.find((choice) => choice.value === speed) ??
    enabledSpeeds[0] ??
    speeds[0];
  const speedName = currentSpeed?.label ?? speedLabel ?? speed;
  const standardSpeed =
    enabledSpeeds.find((choice) =>
      /standard/i.test(`${choice.value} ${choice.label}`),
    ) ?? enabledSpeeds[0];
  const fastSpeed =
    enabledSpeeds.find(
      (choice) =>
        choice.value !== standardSpeed?.value &&
        /fast|ultra/i.test(`${choice.value} ${choice.label}`),
    ) ?? enabledSpeeds.find((choice) => choice.value !== standardSpeed?.value);
  const hasSpeedPicker = Boolean(speeds.length && onSpeedChange);
  const fastModeEnabled = Boolean(
    currentSpeed && standardSpeed && currentSpeed.value !== standardSpeed.value,
  );
  const canToggleSpeed = Boolean(onSpeedChange && standardSpeed && fastSpeed);
  const toggleSpeed = () => {
    if (!onSpeedChange || !standardSpeed || !fastSpeed) return;
    onSpeedChange(fastModeEnabled ? standardSpeed.value : fastSpeed.value);
  };
  const effortSliderStyle = {
    "--sf-chat-composer-effort-progress": `${effortProgress}%`,
  } as CSSProperties;
  useLayoutEffect(() => {
    if (!open) return;
    const panel = modelPanelRef.current;
    if (!panel) return;
    const measure = () => {
      const height = Math.ceil(panel.getBoundingClientRect().height);
      if (height > 0) setModelPanelHeight(height);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    if (modelPanelRef.current) observer.observe(modelPanelRef.current);
    return () => observer.disconnect();
  }, [open, view, models.length, presets.length]);
  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setView("slider");
    } else {
      setSpeedTooltipOpen(false);
    }
  };
  const sliderTicks = Array.from(
    { length: Math.max(1, enabledEfforts.length) },
    (_, index) =>
      enabledEfforts.length > 1
        ? (index / (enabledEfforts.length - 1)) * 100
        : 50,
  );
  const items: ActionMenuItem[] = [
    {
      kind: "custom",
      className: "sf-chat-composer-model-custom",
      content: (
        <div
          className="sf-chat-composer-model-viewport"
          data-view={view}
          data-ready={
            view === "model" && modelPanelHeight !== undefined ? "" : undefined
          }
          style={
            view !== "model" || modelPanelHeight === undefined
              ? undefined
              : { height: modelPanelHeight }
          }
        >
          <div
            className="sf-chat-composer-model-panel"
            data-active={view === "slider" ? "true" : "false"}
            aria-hidden={view !== "slider"}
            inert={view !== "slider"}
          >
            <div className="sf-chat-composer-model-panel-body">
              <div className="sf-chat-composer-model-header">
                {hasSpeedPicker ? (
                  <div className="sf-chat-composer-model-speed-wrap">
                    <button
                      ref={speedButtonRef}
                      type="button"
                      className="sf-chat-composer-model-speed"
                      role="menuitemcheckbox"
                      aria-label={`${speedOptionsLabel}，${speedName ?? speedOptionsLabel}`}
                      aria-describedby={
                        speedTooltipOpen ? speedTooltipId : undefined
                      }
                      aria-checked={fastModeEnabled}
                      disabled={disabled || !canToggleSpeed}
                      onClick={toggleSpeed}
                      onPointerEnter={() => setSpeedTooltipOpen(true)}
                      onPointerLeave={() => setSpeedTooltipOpen(false)}
                      onFocus={() => setSpeedTooltipOpen(true)}
                      onBlur={() => setSpeedTooltipOpen(false)}
                    >
                      <ChatComposerSpeedIcon />
                    </button>
                    {speedTooltipOpen && speedButtonRef.current ? (
                      <ChatComposerSpeedTooltip
                        anchor={speedButtonRef.current}
                        id={speedTooltipId}
                        label={speedName ?? speedOptionsLabel}
                        description={
                          currentSpeed?.description ??
                          (canToggleSpeed
                            ? "点击切换快速模式"
                            : "当前仅有一档速度")
                        }
                      />
                    ) : null}
                  </div>
                ) : (
                  <span
                    className="sf-chat-composer-model-header-spacer"
                    aria-hidden="true"
                  />
                )}
                <button
                  type="button"
                  className="sf-chat-composer-model-view-toggle"
                  aria-label={`${modelLabel}，${modelName}`}
                  onClick={() => {
                    setSpeedTooltipOpen(false);
                    setView("model");
                  }}
                >
                  <span className="sf-chat-composer-model-effort">
                    {effortName}
                  </span>
                  <span className="sf-chat-composer-model-identity">
                    <span>{modelName}</span>
                    <ChevronRight aria-hidden="true" />
                  </span>
                </button>
                {onReset ? (
                  <button
                    type="button"
                    className="sf-chat-composer-model-reset"
                    aria-label={resetLabel}
                    title={resetLabel}
                    disabled={disabled}
                    onClick={() => {
                      onReset();
                      setView("slider");
                    }}
                  >
                    <RotateCcw aria-hidden="true" />
                  </button>
                ) : (
                  <span
                    className="sf-chat-composer-model-header-spacer"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div
                className="sf-chat-composer-model-slider-wrap"
                style={effortSliderStyle}
                onPointerDownCapture={(event) => {
                  sliderPointerStartRef.current = {
                    x: event.clientX,
                    y: event.clientY,
                  };
                  event.currentTarget.removeAttribute("data-dragging");
                }}
                onPointerMoveCapture={(event) => {
                  const start = sliderPointerStartRef.current;
                  if (!start || event.buttons === 0) return;
                  if (
                    Math.hypot(
                      event.clientX - start.x,
                      event.clientY - start.y,
                    ) < 3
                  ) {
                    return;
                  }
                  event.currentTarget.setAttribute("data-dragging", "true");
                }}
                onPointerUpCapture={(event) => {
                  sliderPointerStartRef.current = null;
                  event.currentTarget.removeAttribute("data-dragging");
                }}
                onPointerCancelCapture={(event) => {
                  sliderPointerStartRef.current = null;
                  event.currentTarget.removeAttribute("data-dragging");
                }}
                onLostPointerCaptureCapture={(event) => {
                  sliderPointerStartRef.current = null;
                  event.currentTarget.removeAttribute("data-dragging");
                }}
              >
                <div
                  className="sf-chat-composer-model-slider"
                  aria-hidden="true"
                >
                  <span className="sf-chat-composer-model-slider-track">
                    <span className="sf-chat-composer-model-slider-fill" />
                    <span className="sf-chat-composer-model-slider-ticks">
                      {sliderTicks.map((position) => (
                        <span
                          key={position}
                          data-filled={
                            position <= effortProgress ? "true" : "false"
                          }
                          style={{ left: `${position}%` }}
                        />
                      ))}
                    </span>
                  </span>
                  <span
                    className="sf-chat-composer-model-slider-thumb-rail"
                    aria-hidden="true"
                  >
                    <span className="sf-chat-composer-model-slider-thumb" />
                  </span>
                </div>
                <label className="sf-chat-composer-model-effort-control">
                  <span className="ui-visually-hidden">{effortLabel}</span>
                  <input
                    className="sf-chat-composer-model-effort-input"
                    type="range"
                    min={0}
                    max={effortSliderMax}
                    step={1}
                    value={selectedEffortIndex}
                    aria-label={effortLabel}
                    aria-valuetext={selectedEffort?.label ?? effortName}
                    disabled={
                      disabled || !onEffortChange || enabledEfforts.length < 2
                    }
                    onChange={(event) => {
                      const index = Number(event.currentTarget.value);
                      const progress =
                        enabledEfforts.length > 1
                          ? (index / (enabledEfforts.length - 1)) * 100
                          : 100;
                      event.currentTarget
                        .closest<HTMLElement>(
                          ".sf-chat-composer-model-slider-wrap",
                        )
                        ?.style.setProperty(
                          "--sf-chat-composer-effort-progress",
                          `${progress}%`,
                        );
                      const choice = enabledEfforts[index];
                      if (choice) onEffortChange?.(choice.value);
                    }}
                    onKeyDown={(event) => event.stopPropagation()}
                    onPointerDown={(event) => event.stopPropagation()}
                  />
                </label>
              </div>
            </div>
          </div>
          <div
            className="sf-chat-composer-model-panel"
            data-active={view === "model" ? "true" : "false"}
            aria-hidden={view !== "model"}
            inert={view !== "model"}
          >
            <div
              ref={modelPanelRef}
              className="sf-chat-composer-model-panel-body"
            >
              <div
                className="sf-chat-composer-model-list"
                role="group"
                aria-label={modelLabel}
              >
                {presets.length > 0 && (
                  <>
                    <div className="sf-chat-composer-model-section-label">
                      {presetLabel}
                    </div>
                    {presets.map((preset, index) => (
                      <button
                        key={preset.id}
                        type="button"
                        role="menuitem"
                        className="sf-chat-composer-model-list-item sf-chat-composer-model-preset"
                        disabled={preset.disabled}
                        onClick={() => {
                          preset.onSelect();
                          setOpen(false);
                        }}
                      >
                        <span
                          className="sf-chat-composer-model-shortcut"
                          aria-hidden="true"
                        >
                          {preset.shortcut ?? index + 1}
                        </span>
                        <span className="sf-chat-composer-model-item-copy">
                          <span>{preset.label}</span>
                          {preset.description != null && (
                            <span>{preset.description}</span>
                          )}
                        </span>
                        {preset.trailing != null && (
                          <span className="sf-chat-composer-model-item-trailing">
                            {preset.trailing}
                          </span>
                        )}
                      </button>
                    ))}
                  </>
                )}
                <div className="sf-chat-composer-model-section-label">
                  {modelLabel}
                </div>
                {models.map((choice) => {
                  const selected = choice.value === model;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      className="sf-chat-composer-model-list-item"
                      disabled={choice.disabled}
                      onClick={() => {
                        onModelChange(choice.value);
                        if (choice.efforts !== undefined && onEffortChange)
                          onEffortChange(
                            defaultEffortFor(
                              choice.efforts,
                              choice.defaultEffort,
                            ),
                          );
                        setView("slider");
                      }}
                    >
                      <span className="sf-chat-composer-model-item-copy">
                        <span>{choice.label}</span>
                        {choice.description != null && (
                          <span>{choice.description}</span>
                        )}
                      </span>
                      {choice.trailing != null && (
                        <span className="sf-chat-composer-model-item-trailing">
                          {choice.trailing}
                        </span>
                      )}
                      <Check
                        className="sf-chat-composer-model-item-check"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];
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
      <ActionMenu
        open={open}
        onOpenChange={handleOpenChange}
        modal={false}
        side="top"
        align="end"
        sideOffset={4}
        label={[
          label,
          modelName,
          effortName,
          speedName ? `${speedOptionsLabel}，${speedName}` : undefined,
        ]
          .filter(Boolean)
          .join("，")}
        contentClassName="sf-chat-composer-model-menu"
        triggerProps={{
          size: "small",
          disabled,
          className: "sf-chat-composer-model-trigger",
        }}
        trigger={
          <span className="sf-chat-composer-model-trigger-content">
            <span className="sf-chat-composer-model-trigger-model">
              {modelName}
            </span>
            <span className="sf-chat-composer-model-trigger-effort">
              {effortName}
            </span>
            <ChevronDown
              className="sf-chat-composer-model-trigger-chevron"
              aria-hidden="true"
            />
          </span>
        }
        items={items}
      />
    </>
  );
} /** Codex-style double bolt used only by the response-speed picker. */
type ChatComposerSpeedTooltipPosition = {
  top: number;
  left: number;
  placement: "top" | "bottom";
  arrowOffset: number;
  colorScheme: string;
};

/**
 * The menu clips its own content for rounded scrolling views, so the speed hint
 * lives in a viewport portal instead of overflowing from inside the menu.
 */
function ChatComposerSpeedTooltip({
  anchor,
  id,
  label,
  description,
}: {
  anchor: HTMLElement;
  id: string;
  label: string;
  description: ReactNode;
}) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<ChatComposerSpeedTooltipPosition>();

  useLayoutEffect(() => {
    const view = anchor.ownerDocument.defaultView;
    if (!view) return;
    const updatePosition = () => {
      const tooltip = tooltipRef.current;
      if (!tooltip) return;
      const anchorRect = anchor.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const width = Math.min(
        190,
        Math.max(tooltipRect.width, 120),
        view.innerWidth - 16,
      );
      const height = Math.max(tooltipRect.height, 42);
      const edge = 8;
      const gap = 8;
      const placement =
        anchorRect.top >= height + gap + edge ? "top" : "bottom";
      const top =
        placement === "top"
          ? anchorRect.top - height - gap
          : Math.min(anchorRect.bottom + gap, view.innerHeight - height - edge);
      const left = Math.max(
        edge,
        Math.min(anchorRect.left - 3, view.innerWidth - width - edge),
      );
      const arrowOffset = Math.max(
        14,
        Math.min(anchorRect.left + anchorRect.width / 2 - left, width - 14),
      );
      setPosition({
        top: Math.max(edge, top),
        left,
        placement,
        arrowOffset,
        colorScheme: view.getComputedStyle(anchor).colorScheme,
      });
    };

    updatePosition();
    view.addEventListener("resize", updatePosition);
    view.addEventListener("scroll", updatePosition, true);
    return () => {
      view.removeEventListener("resize", updatePosition);
      view.removeEventListener("scroll", updatePosition, true);
    };
  }, [anchor, description, label]);

  return createPortal(
    <div
      ref={tooltipRef}
      id={id}
      role="tooltip"
      className="sf-chat-composer-model-speed-tooltip"
      data-placement={position?.placement ?? "top"}
      data-ready={position ? "" : undefined}
      style={
        position
          ? ({
              top: position.top,
              left: position.left,
              colorScheme: position.colorScheme,
              "--sf-chat-composer-speed-tooltip-arrow-x": `${position.arrowOffset}px`,
            } as CSSProperties)
          : { top: 0, left: 0, visibility: "hidden" }
      }
    >
      <strong>{label}</strong>
      <span>{description}</span>
    </div>,
    anchor.ownerDocument.body,
  );
}

function ChatComposerSpeedIcon() {
  return (
    <svg
      className="sf-chat-composer-speed-icon"
      data-selfui-chat-speed-icon=""
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M13.0786 1.55011C13.9091 0.809873 15.2492 1.57891 14.977 2.70246L13.9692 6.86066H18.646C19.6364 6.86066 20.1753 8.01802 19.5376 8.7757L11.8305 17.928C11.5939 18.2088 11.1739 18.2447 10.893 18.0081C10.6126 17.7715 10.5765 17.3514 10.8129 17.0706L18.2915 8.19074H15.1225C15.1157 8.46401 15.0237 8.74169 14.8208 8.98273L7.15962 18.0804C6.36711 19.0215 4.84632 18.2507 5.13619 17.055L6.0854 13.139H1.6772C0.580378 13.139 -0.0166108 11.8569 0.689896 11.0179L8.35103 1.92023C9.14353 0.979292 10.6642 1.75002 10.3745 2.94562L9.42525 6.86164H12.6001L13.5385 2.98957L13.3598 3.17902C13.1072 3.44557 12.6859 3.45706 12.4194 3.20441C12.1535 2.9517 12.1426 2.53129 12.395 2.26496L12.9995 1.62629L13.0786 1.55011ZM1.76314 11.8089H7.77583L6.59322 16.6868L13.7475 8.19171H7.73482L8.91646 3.31281L1.76314 11.8089Z"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Host-supplied reasoning speed tiers. Selecting a tier never submits a draft. */
export function ChatComposerSpeedPicker({
  speeds,
  value,
  onValueChange,
  label = "响应速度",
  disabled,
}: {
  speeds: readonly ChatComposerSpeedChoice[];
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const current = speeds.find((choice) => choice.value === value);
  return (
    <ChatComposerMenu
      label={`${label}，${current?.label ?? value}`}
      icon={<ChatComposerSpeedIcon />}
      summary={current?.label ?? value}
      disabled={disabled || !speeds.length}
      items={[
        {
          kind: "radio-group",
          label,
          value,
          options: speeds.map(
            ({ value, label, description, trailing, disabled }) => ({
              value,
              label,
              description,
              trailing,
              disabled,
            }),
          ),
          onValueChange,
        },
      ]}
    />
  );
}
