import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  Dialog,
  SearchSelect,
  type SearchSelectOption,
} from "./index";

const baseOptions: SearchSelectOption<{ role: string }>[] = [
  { value: "u1", label: "Alice", description: "@alice", data: { role: "admin" } },
  { value: "u2", label: "Bob", description: "@bob", data: { role: "editor" } },
  { value: "u3", label: "Charlie", disabled: true, data: { role: "viewer" } },
];

describe("SearchSelect", () => {
  it("supports single-select local filtering, keyboard nav, and clearable", () => {
    function Harness() {
      const [val, setVal] = useState<string | null>(null);
      return (
        <SearchSelect
          ariaLabel="选择成员"
          options={baseOptions}
          value={val}
          clearable
          placeholder="搜索成员"
          onValueChange={(next) => setVal(Array.isArray(next) ? next[0] ?? null : next)}
        />
      );
    }

    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "选择成员" });
    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "bo" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByText("Bob")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "清空选项" }));
    expect(document.querySelector(".ui-search-select-single-value")).toBeNull();
  });

  it("supports multiple chips inside the box, Backspace removal, and maxTagCount", () => {
    function Harness() {
      const [val, setVal] = useState<string[]>(["u1", "u2"]);
      return (
        <SearchSelect
          ariaLabel="多选成员"
          multiple
          maxTagCount={1}
          options={baseOptions}
          value={val}
          onValueChange={(next) => setVal(Array.isArray(next) ? next : [])}
        />
      );
    }

    render(<Harness />);
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();

    const input = screen.getByRole("combobox", { name: "多选成员" });
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(screen.queryByText("+1")).toBeNull();
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });

  it("supports remote search, selectedOptions echo, custom renderOption actions, and Escape inside Dialog", async () => {
    const onSearch = vi.fn();
    const onPermission = vi.fn();
    const onOpenChange = vi.fn();

    function Harness() {
      const [val, setVal] = useState<string[]>(["u1"]);
      return (
        <Dialog open title="分享设置" onOpenChange={onOpenChange}>
          <SearchSelect
            ariaLabel="分享给"
            multiple
            remote
            loading={false}
            options={[]}
            selectedOptions={[baseOptions[0]!]}
            value={val}
            onSearch={onSearch}
            onValueChange={(next) => setVal(Array.isArray(next) ? next : [])}
            renderTag={(opt, { onRemove }) => (
              <span data-testid={`chip-${opt.value}`}>
                {opt.label}
                <button type="button" onClick={onRemove}>
                  删
                </button>
              </span>
            )}
            renderOption={(opt) => (
              <div className="ui-search-select-option-row">
                <span>{opt.label}</span>
                <Button
                  size="small"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPermission(opt.value);
                  }}
                >
                  写
                </Button>
              </div>
            )}
          />
        </Dialog>
      );
    }

    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "分享给" });
    expect(screen.getByTestId("chip-u1")).toBeInTheDocument();

    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Alice/ })).toBeInTheDocument();

    // Inner button action does not dismiss menu or Dialog
    fireEvent.click(screen.getByRole("button", { name: "写" }));
    expect(onPermission).toHaveBeenCalledWith("u1");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "分享设置" })).toBeVisible();

    // Remote search forwards query
    fireEvent.change(input, { target: { value: "zz" } });
    expect(onSearch).toHaveBeenCalledWith("zz");
    expect(screen.getByText("无匹配结果")).toBeInTheDocument();

    // Escape closes ONLY the dropdown menu, NOT the Dialog, and clears stale query text
    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).toBeNull();
    });
    expect(input).toHaveValue("");
    expect(onSearch).toHaveBeenLastCalledWith("");
    expect(screen.getByRole("dialog", { name: "分享设置" })).toBeVisible();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
