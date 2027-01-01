import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  ensureFocusModalityTracker,
  getFocusModality,
  resetFocusModalityForTests,
} from "./focus-modality";

describe("focus-modality tracker", () => {
  beforeEach(() => {
    ensureFocusModalityTracker();
    resetFocusModalityForTests();
  });

  it("defaults to pointer modality and mirrors it to documentElement", () => {
    expect(getFocusModality()).toBe("pointer");
    expect(document.documentElement.dataset.focusModality).toBe("pointer");
  });

  it("switches to keyboard on Tab and arrow keys and returns to pointer on pointerdown", () => {
    fireEvent.keyDown(document, { key: "Tab" });
    expect(getFocusModality()).toBe("keyboard");
    expect(document.documentElement.dataset.focusModality).toBe("keyboard");

    fireEvent.pointerDown(document.body);
    expect(getFocusModality()).toBe("pointer");
    expect(document.documentElement.dataset.focusModality).toBe("pointer");

    fireEvent.keyDown(document, { key: "ArrowDown" });
    expect(getFocusModality()).toBe("keyboard");
  });

  it("keeps pointer modality when typing, pressing Enter in inputs, or pressing Escape", () => {
    render(<input aria-label="标题" />);
    const input = screen.getByRole("textbox", { name: "标题" });
    input.focus();

    fireEvent.keyDown(input, { key: "a" });
    expect(getFocusModality()).toBe("pointer");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(getFocusModality()).toBe("pointer");

    fireEvent.keyDown(input, { key: "Escape" });
    expect(getFocusModality()).toBe("pointer");

    fireEvent.keyDown(input, { key: "Tab" });
    expect(getFocusModality()).toBe("keyboard");
  });

  it("switches to keyboard on Enter/Space when focused on a button", () => {
    render(<button type="button">操作</button>);
    const button = screen.getByRole("button", { name: "操作" });
    button.focus();

    fireEvent.keyDown(button, { key: " " });
    expect(getFocusModality()).toBe("keyboard");
  });
});
