export type XRayIssueKind = "field-size-mismatch" | "row-height-mismatch";

export type XRayRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export type XRayIssue = {
  id: string;
  kind: XRayIssueKind;
  severity: "warning";
  message: string;
  component: string;
  rect: XRayRect;
  element: HTMLElement;
};

export type XRayBox = {
  element: HTMLElement;
  component: string;
  size: string;
  variant?: string;
  width: number;
  height: number;
  fontSize: string;
  radius: string;
  rect: XRayRect;
  issues: XRayIssue[];
};

export type PickedComponentInfo = {
  element: HTMLElement;
  component: string;
  size: string;
  variant?: string;
  width: number;
  height: number;
  fontSize: string;
  radius: string;
  className: string;
  rect: XRayRect;
};

const FIELD_CONTROL_SELECTOR = [
  '[data-sf-component="input"]',
  '[data-sf-component="select"]',
  '[data-sf-component="search-select"]',
  '[data-sf-component="date-field"]',
  '[data-sf-component="dynamic-tags"]',
  '[data-sf-component="button"]',
].join(", ");

const ROW_CONTROL_COMPONENTS = new Set([
  "input",
  "select",
  "search-select",
  "date-field",
  "dynamic-tags",
  "button",
]);

function inferComponentName(element: HTMLElement): string {
  const attr = element.dataset.sfComponent;
  if (attr) return attr;
  for (const cls of Array.from(element.classList)) {
    if (cls.startsWith("ui-") && cls.length > 3) {
      return cls.slice(3);
    }
  }
  return element.tagName.toLowerCase();
}

function toRect(rect: DOMRect): XRayRect {
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  };
}

function isHiddenElement(element: HTMLElement): boolean {
  if (element.hidden || element.hasAttribute("hidden")) return true;
  if (element.closest('[aria-hidden="true"], [inert]')) return true;
  if (element.style.display === "none" || element.style.visibility === "hidden") {
    return true;
  }
  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return true;
  }
  return false;
}

export function readElementTelemetry(element: HTMLElement): PickedComponentInfo {
  const rawRect = element.getBoundingClientRect();
  const rect = toRect(rawRect);
  const style =
    typeof window !== "undefined" && typeof window.getComputedStyle === "function"
      ? window.getComputedStyle(element)
      : null;

  const component = inferComponentName(element);
  const size = element.dataset.size ?? element.dataset.controlSize ?? "default";
  const variant = element.dataset.variant || undefined;
  const className =
    typeof element.className === "string"
      ? element.className
      : (element.getAttribute("class") ?? "");

  return {
    element,
    component,
    size,
    variant,
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    fontSize: style?.fontSize ?? "",
    radius: style?.borderTopLeftRadius || style?.borderRadius || "",
    className,
    rect,
  };
}

export function analyzeLayoutXRay(root: ParentNode = document): {
  boxes: XRayBox[];
  issues: XRayIssue[];
} {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-sf-component]"));
  const boxes: XRayBox[] = [];
  const boxByElement = new Map<HTMLElement, XRayBox>();
  const issues: XRayIssue[] = [];

  for (const element of nodes) {
    if (element.closest('[data-sf-devtools="true"]')) continue;
    if (isHiddenElement(element)) continue;

    const info = readElementTelemetry(element);
    const box: XRayBox = {
      element,
      component: info.component,
      size: info.size,
      variant: info.variant,
      width: info.width,
      height: info.height,
      fontSize: info.fontSize,
      radius: info.radius,
      rect: info.rect,
      issues: [],
    };
    boxes.push(box);
    boxByElement.set(element, box);
  }

  let issueIndex = 0;

  // Check 1: field-size-mismatch
  for (const box of boxes) {
    if (box.component !== "field") continue;
    const fieldSize = box.element.dataset.controlSize ?? box.element.dataset.size ?? "default";
    const controls = Array.from(
      box.element.querySelectorAll<HTMLElement>(FIELD_CONTROL_SELECTOR),
    );
    for (const control of controls) {
      if (control.closest('[data-sf-devtools="true"]')) continue;
      if (control.closest('[data-sf-component="field"]') !== box.element) continue;
      if (isHiddenElement(control)) continue;

      const component = control.dataset.sfComponent ?? "control";
      const controlSize = control.dataset.size ?? "default";
      if (component === "button" && controlSize === "icon") continue;

      if (controlSize !== fieldSize) {
        issueIndex += 1;
        const targetBox = boxByElement.get(control);
        const rect = targetBox ? targetBox.rect : toRect(control.getBoundingClientRect());
        const issue: XRayIssue = {
          id: `field-size-mismatch-${issueIndex}`,
          kind: "field-size-mismatch",
          severity: "warning",
          component,
          message: `标签声明尺寸为 "${fieldSize}"，但内部 ${component} 为 "${controlSize}"。`,
          rect,
          element: control,
        };
        issues.push(issue);
        if (targetBox) {
          targetBox.issues.push(issue);
        } else {
          box.issues.push(issue);
        }
      }
    }
  }

  // Check 2: row-height-mismatch (only when rendered heights are > 0)
  const comparableControls = boxes.filter((box) => {
    if (!ROW_CONTROL_COMPONENTS.has(box.component)) return false;
    if (box.component === "button" && box.size === "icon") return false;
    if (
      box.component === "button" &&
      (box.variant === "ghost" ||
        box.element.classList.contains("ui-button-ghost")) &&
      box.rect.height < 28
    ) {
      return false;
    }
    return box.rect.height > 0 && box.rect.width > 0;
  });

  const reportedRowPairs = new Set<string>();
  for (let i = 0; i < comparableControls.length; i += 1) {
    const a = comparableControls[i];
    const centerA = a.rect.top + a.rect.height / 2;
    const dialogA = a.element.closest('[role="dialog"], [data-sf-component="dialog"]');

    for (let j = i + 1; j < comparableControls.length; j += 1) {
      const b = comparableControls[j];
      if (a.element.contains(b.element) || b.element.contains(a.element)) continue;

      const dialogB = b.element.closest('[role="dialog"], [data-sf-component="dialog"]');
      if (dialogA !== dialogB) continue;

      const centerB = b.rect.top + b.rect.height / 2;
      if (Math.abs(centerA - centerB) > 12) continue;

      const diff = Math.abs(a.rect.height - b.rect.height);
      if (diff <= 2) continue;

      const pairKey = `${i}:${j}`;
      if (reportedRowPairs.has(pairKey)) continue;
      reportedRowPairs.add(pairKey);

      issueIndex += 1;
      const roundedA = Math.round(a.rect.height);
      const roundedB = Math.round(b.rect.height);
      const issue: XRayIssue = {
        id: `row-height-mismatch-${issueIndex}`,
        kind: "row-height-mismatch",
        severity: "warning",
        component: b.component,
        message: `同行控件高度不一致：${a.component} (${roundedA}px) 与 ${b.component} (${roundedB}px) 相差 ${Math.round(diff)}px。`,
        rect: b.rect,
        element: b.element,
      };
      issues.push(issue);
      b.issues.push(issue);
    }
  }

  return { boxes, issues };
}
