import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog, DynamicTags } from "./index";

describe("DynamicTags", () => {
  it("opens inline input from +, commits on Enter/blur, enforces max and dedup", async () => {
    function Harness() {
      const [tags, setTags] = useState<string[]>(["Bi"]);
      return (
        <DynamicTags
          value={tags}
          max={3}
          size="small"
          placeholder="输入标签"
          onValueChange={setTags}
        />
      );
    }

    render(<Harness />);
    expect(screen.getByText("Bi")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();

    // Enter commits and deduplicates
    fireEvent.click(screen.getByRole("button", { name: "添加标签" }));
    const input = screen.getByRole("textbox", { name: "添加标签" });
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "  Bi  " } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getAllByText("Bi")).toHaveLength(1);

    // Add valid tag via Enter
    fireEvent.click(screen.getByRole("button", { name: "添加标签" }));
    const input2 = screen.getByRole("textbox", { name: "添加标签" });
    fireEvent.change(input2, { target: { value: "React" } });
    fireEvent.keyDown(input2, { key: "Enter" });
    expect(screen.getByText("React")).toBeInTheDocument();

    // Add third tag via blur -> hides + button at max=3
    fireEvent.click(screen.getByRole("button", { name: "添加标签" }));
    const input3 = screen.getByRole("textbox", { name: "添加标签" });
    fireEvent.change(input3, { target: { value: "SelfUI" } });
    fireEvent.blur(input3);
    expect(screen.getByText("SelfUI")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "添加标签" })).toBeNull();

    // Removing restores + button
    fireEvent.click(screen.getByRole("button", { name: "移除 SelfUI" }));
    expect(screen.getByRole("button", { name: "添加标签" })).toBeInTheDocument();
  });

  it("ignores Enter during IME composition and cancels on Escape without closing Dialog", async () => {
    const onOpenChange = vi.fn();
    function Harness() {
      const [tags, setTags] = useState<string[]>([]);
      return (
        <Dialog open title="编辑器" onOpenChange={onOpenChange}>
          <DynamicTags value={tags} onValueChange={setTags} />
        </Dialog>
      );
    }

    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "添加标签" }));
    const input = screen.getByRole("textbox", { name: "添加标签" });
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "标签" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(document.querySelector(".ui-tag")).toBeNull();
    fireEvent.compositionEnd(input);

    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("textbox", { name: "添加标签" })).toBeNull();
    });
    expect(screen.getByRole("dialog", { name: "编辑器" })).toBeVisible();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("supports onCreate and validate hooks", () => {
    const onChange = vi.fn();
    render(
      <DynamicTags
        value={[]}
        onCreate={(raw) => raw.toUpperCase()}
        validate={(next) => next.length >= 2}
        onValueChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "添加标签" }));
    fireEvent.change(screen.getByRole("textbox", { name: "添加标签" }), {
      target: { value: "a" },
    });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "添加标签" }), {
      key: "Enter",
    });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "添加标签" }));
    fireEvent.change(screen.getByRole("textbox", { name: "添加标签" }), {
      target: { value: "ui" },
    });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "添加标签" }), {
      key: "Enter",
    });
    expect(onChange).toHaveBeenCalledWith(["UI"]);
  });
});
