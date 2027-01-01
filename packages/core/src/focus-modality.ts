export type FocusModality = "pointer" | "keyboard";

const NAVIGATION_KEYS = new Set([
  "Tab",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

const ACTIVATION_KEYS = new Set(["Enter", " "]);

const TEXT_INPUT_TYPES = new Set([
  "text",
  "password",
  "email",
  "search",
  "url",
  "tel",
  "number",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
]);

let installed = false;
let currentModality: FocusModality = "pointer";

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "TEXTAREA") return true;
  if (tag === "INPUT") {
    const type = ((target as HTMLInputElement).type || "text").toLowerCase();
    return TEXT_INPUT_TYPES.has(type);
  }
  return Boolean(target.closest("[contenteditable='true'], [contenteditable='']"));
}

function applyModality(next: FocusModality) {
  currentModality = next;
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.dataset.focusModality = next;
  }
}

function handlePointerInput() {
  if (currentModality !== "pointer") applyModality("pointer");
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (NAVIGATION_KEYS.has(event.key)) {
    if (currentModality !== "keyboard") applyModality("keyboard");
    return;
  }
  if (
    ACTIVATION_KEYS.has(event.key) &&
    !isEditableElement(document.activeElement)
  ) {
    if (currentModality !== "keyboard") applyModality("keyboard");
  }
}

/**
 * Tracks whether the user is currently navigating with a pointer or keyboard
 * and mirrors it to `html[data-focus-modality]` so programmatic focus return
 * after mouse actions never flashes distracting focus rings on buttons.
 */
export function ensureFocusModalityTracker() {
  if (typeof document === "undefined") return;
  applyModality(currentModality);
  if (installed) return;
  installed = true;
  document.addEventListener("pointerdown", handlePointerInput, true);
  document.addEventListener("mousedown", handlePointerInput, true);
  document.addEventListener("touchstart", handlePointerInput, true);
  document.addEventListener("keydown", handleKeyDown, true);
}

export function getFocusModality(): FocusModality {
  return currentModality;
}

export function resetFocusModalityForTests() {
  applyModality("pointer");
}
