import {
  isPreviewPlatform,
  type NativePreviewPlatform,
} from "./preview-platforms.ts";

export const nativePreviewVersion = 1;
export const nativePreviewPath = "/__selfui/native-preview";
export const nativePreviewVideo = {
  magic: "SUP1",
  codec: "vp8",
  width: 480,
  height: 848,
  maxFrameBytes: 2 * 1024 * 1024,
} as const;

const nativeFixtures = {
  "component/affix": "affix",
  "component/autocomplete": "autocomplete",
  "component/carousel": "carousel",
  "component/code-editor": "code-editor",
  "component/collapse": "collapse",
  "component/color-swatch-group": "color-swatch-group",
  "component/data-table": "data-table",
  "component/disclosure": "disclosure",
  "component/feedback-provider": "feedback-provider",
  "component/file-dropzone": "file-dropzone",
  "component/file-picker": "file-picker",
  "component/gradient-text": "gradient-text",
  "component/icon": "icon",
  "component/image-viewer": "image-viewer",
  "component/infinite-list": "infinite-list",
  "component/inline-alert": "inline-alert",
  "component/number-field": "number-field",
  "component/page-loading": "page-loading",
  "component/popover": "popover",
  "component/radio-group": "radio-group",
  "component/result-state": "result-state",
  "component/selected-files": "selected-files",
  "component/skeleton": "skeleton",
  "component/slider": "slider",
  "component/spinner": "spinner",
  "component/surface": "surface",
  "component/tag-input": "tag-input",
  "component/text-field": "text-field",
  "component/theme-mode-button": "theme-mode-button",
  "component/toast-provider": "toast-provider",
  "component/tooltip": "tooltip",
  "component/app-shell-account-panel": "app-shell-account-panel",
  "component/data-workspace": "data-workspace",
  "component/form-grid": "form-grid",
  "component/inline-note": "inline-note",
  "component/metadata-summary": "metadata-summary",
  "component/record-list": "record-list",
  "component/record-row": "record-row",
  "component/resource-browser-layout": "resource-browser-layout",
  "component/resource-icon": "resource-icon",
  "component/resource-preview": "resource-preview",
  "component/resource-workspace": "resource-workspace",
  "component/auth-loading-screen": "auth-loading-screen",
  "component/chat-activity-icon": "chat-activity-icon",
  "component/chat-composer-plan-button": "chat-composer-plan-button",
  "component/chat-composer-references": "chat-composer-references",
  "component/chat-markdown": "chat-markdown",
  "component/chat-page-notice": "chat-page-notice",
  "component/chat-retry-button": "chat-retry-button",
  "component/chat-sidebar-toggle": "chat-sidebar-toggle",
  "component/chat-turn": "chat-turn",
  "component/chat-voice-start-icon": "chat-voice-start-icon",
  "component/button": "button",
  "component/input": "input",
  "component/switch": "switch",
  "component/checkbox": "checkbox",
  "component/checkbox-field": "checkbox-field",
  "component/badge": "badge",
  "component/tag": "tag",
  "component/avatar": "avatar",
  "component/empty-state": "empty-state",
  "component/key-value": "key-value",
  "component/statistic": "statistic",
  "component/progress": "progress",
  "component/meter": "meter",
  "component/textarea": "textarea",
  "component/field": "field",
  "component/search-field": "search-field",
  "component/card": "card",
  "component/page-header": "page-header",
  "component/loading-rows": "loading-rows",
  "component/error-notice": "error-notice",
  "component/timeline": "timeline",
  "component/capability-status-list": "capability-status-list",
  "component/table": "table",
  "component/auth-layout": "auth-layout",
  "component/auth-divider": "auth-divider",
  "component/password-input": "password-input",
  "component/auth-progress": "auth-progress",
  "component/auth-error": "auth-error",
  "component/load-state": "load-state",
  "component/toolbar": "toolbar",
  "component/checkbox-group": "checkbox-group",
  "component/breadcrumbs": "breadcrumbs",
  "component/pagination": "pagination",
  "component/nav-group": "nav-group",
  "component/segmented-control": "segmented-control",
  "component/tabs": "tabs",
  "component/resource-list": "resource-list",
  "component/page-transition": "page-transition",
  "component/error-boundary": "error-boundary",
  "component/chat-header": "chat-header",
  "component/chat-user-message": "chat-user-message",
  "component/chat-thread": "chat-thread",
  "component/chat-message": "chat-message",
  "component/chat-content": "chat-content",
  "component/chat-response": "chat-response",
  "component/chat-thinking": "chat-thinking",
  "component/chat-plan": "chat-plan",
  "component/chat-activity": "chat-activity",
  "component/chat-command-output": "chat-command-output",
  "component/chat-run-notice": "chat-run-notice",
  "component/chat-voice-waveform": "chat-voice-waveform",
  "component/chat-approval": "chat-approval",
  "component/chat-message-queue": "chat-message-queue",
  "component/chat-composer": "chat-composer",
  "component/authentication-settings": "auth-settings",
  "component/account-settings": "account-settings",
  "component/chat-page": "chat",
  "component/copy-value": "copy-value",
  "component/code-block": "code-block",
  "component/app-shell": "app-shell",
  "component/dialog": "dialog",
  "component/confirm-dialog": "confirm-dialog",
  "component/scroll-area": "scroll-area",
  "component/sandbox-preview": "sandbox-preview",
  "component/chat-follow-ups": "chat-follow-ups",
  "component/chat-file-diff": "chat-file-diff",
  "component/chat-change-summary": "chat-change-summary",
  "component/chat-file-review": "chat-file-review",
  "component/chat-activity-view-button": "chat-activity-view-button",
  "application/authentication/sign-in": "sign-in",
  "application/authentication/settings": "auth-settings",
  "application/account/settings": "account-settings",
  "application/ai-agent/chat": "chat",
  "component/select": "select",
  "component/date-field": "date-field",
  "component/action-menu": "action-menu",
  "component/form-dialog": "form-dialog",
  "component/secret-dialog": "secret-dialog",
  "component/account-password-dialog": "account-password-dialog",
  "component/account-oauth-dialog": "account-oauth-dialog",
  "component/chat-workspace": "chat-workspace",
  "component/chat-header-actions": "chat-header-actions",
  "component/chat-reply-actions": "chat-reply-actions",
  "component/chat-command-activity": "chat-command-activity",
  "component/chat-image-activity": "chat-image-activity",
  "component/chat-plan-proposal": "chat-plan-proposal",
  "component/chat-task-run": "chat-task-run",
  "component/chat-execution-group": "chat-execution-group",
  "component/chat-tool-call": "chat-tool-call",
  "component/chat-exploration": "chat-exploration",
  "component/chat-tool-details": "chat-tool-details",
  "component/chat-project-dialog": "chat-project-dialog",
  "component/chat-composer-select": "chat-composer-select",
  "component/chat-attachments": "chat-attachments",
  "component/chat-attachment-preview": "chat-attachment-preview",
  "component/chat-voice-session": "chat-voice-session",
  "component/chat-voice-button": "chat-voice-button",
  "component/chat-voice-controls": "chat-voice-controls",
  "component/chat-composer-dictation-button": "chat-composer-dictation-button",
  "component/chat-composer-attachments-menu": "chat-composer-attachments-menu",
  "component/chat-composer-speed-picker": "chat-composer-speed-picker",
  "component/chat-composer-menu": "chat-composer-menu",
  "component/chat-composer-model-picker": "chat-composer-model-picker",
  "component/chat-composer-run-actions": "chat-composer-run-actions",
  "component/chat-inline-message-edit": "chat-inline-message-edit",
  "component/chat-landing": "chat-landing",
  "component/chat-message-actions": "chat-message-actions",
  "component/chat-artifact-panel": "chat-artifact-panel",
  "component/chat-session-navigation": "chat-session-navigation",
  "component/chat-history-sidebar": "chat-history-sidebar",
  "component/chat-conversation-sidebar": "chat-conversation-sidebar",
  "component/chat-file-list": "chat-file-list",
} as const;
export type NativePreviewFixture =
  (typeof nativeFixtures)[keyof typeof nativeFixtures];
export type NativePreviewTarget =
  `component/${string}` | `application/${string}/${string}`;

export const nativePreviewTargets = Object.keys(
  nativeFixtures,
) as readonly (keyof typeof nativeFixtures)[];

// Source coverage is shared. Runtime availability and publication are still
// evaluated independently for each platform by the gateway.
export function nativePreviewTargetsFor(
  _platform: NativePreviewPlatform,
): readonly NativePreviewTarget[] {
  return nativePreviewTargets;
}

export interface NativePreviewStatus {
  version: typeof nativePreviewVersion;
  platforms: Partial<Record<NativePreviewPlatform, NativePreviewTarget[]>>;
}

export function isNativePreviewPlatform(
  value: unknown,
): value is NativePreviewPlatform {
  return (
    typeof value === "string" && value !== "web" && isPreviewPlatform(value)
  );
}

export function nativeFixtureFor(
  target: NativePreviewTarget,
  _platform?: NativePreviewPlatform,
): NativePreviewFixture | undefined {
  return Object.hasOwn(nativeFixtures, target)
    ? nativeFixtures[target as keyof typeof nativeFixtures]
    : undefined;
}

export function isNativePreviewFixture(
  value: unknown,
): value is NativePreviewFixture {
  return Object.values(nativeFixtures).some((id) => id === value);
}

export function nativePreviewAcceptsText(fixture: NativePreviewFixture) {
  return (
    fixture === "sign-in" ||
    fixture === "input" ||
    fixture === "textarea" ||
    fixture === "field" ||
    fixture === "search-field" ||
    fixture === "password-input" ||
    fixture === "form-dialog" ||
    fixture === "secret-dialog" ||
    fixture === "account-password-dialog" ||
    fixture === "auth-settings" ||
    fixture === "account-settings" ||
    fixture === "chat" ||
    fixture === "chat-composer" ||
    fixture === "chat-inline-message-edit"
  );
}

export const previewKeys = [
  "Backspace",
  "Enter",
  "ArrowLeft",
  "ArrowRight",
] as const;
export type PreviewKey = (typeof previewKeys)[number];
const pointerPhases = ["down", "move", "up", "cancel"] as const;

export type NativePreviewInput =
  | {
      type: "pointer";
      phase: (typeof pointerPhases)[number];
      x: number;
      y: number;
    }
  | { type: "text"; text: string }
  | { type: "key"; key: PreviewKey };

/** Rebuild only recognised messages. There is no shell, OS key or URL input. */
export function parseNativePreviewInput(
  input: unknown,
): NativePreviewInput | undefined {
  if (typeof input !== "object" || input === null) return;
  const data = input as Record<string, unknown>;
  if (data.type === "pointer") {
    const { phase, x, y } = data;
    const checkedPhase = pointerPhases.find((value) => value === phase);
    if (
      checkedPhase &&
      typeof x === "number" &&
      typeof y === "number" &&
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      x >= 0 &&
      x <= 1 &&
      y >= 0 &&
      y <= 1
    ) {
      return { type: "pointer", phase: checkedPhase, x, y };
    }
  }
  if (data.type === "key") {
    const key = previewKeys.find((value) => value === data.key);
    if (key) return { type: "key", key };
  }
  if (
    data.type === "text" &&
    typeof data.text === "string" &&
    data.text.length > 0 &&
    data.text.length <= 128 &&
    !/[\x00-\x1f\x7f-\x9f]/u.test(data.text)
  ) {
    return { type: "text", text: data.text };
  }
}
