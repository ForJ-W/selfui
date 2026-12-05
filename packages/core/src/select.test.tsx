import { useState } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Select, Dialog } from "./index";

describe("designed select", () => {
  it("renders a real custom popup, uses labels, and submits raw values including empty", async () => {
    const change = vi.fn();
    render(
      <form aria-label="筛选">
        <label htmlFor="filter">文件排序</label>
        <Select
          id="filter"
          name="sort"
          defaultValue="size"
          onValueChange={change}
        >
          <option value="">全部</option>
          <option value="size">文件大小</option>
          <option value="option:">保留字也是普通值</option>
        </Select>
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "文件排序" });
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger.querySelector(".ui-select-value")).toHaveTextContent(
      "文件大小",
    );
    expect(trigger).toHaveTextContent("文件大小");
    expect(change).not.toHaveBeenCalled();
    await userEvent.click(trigger);
    expect(screen.getByRole("listbox")).toHaveClass("ui-select-content");
    expect(screen.getByRole("option", { name: "文件大小" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(screen.getByRole("option", { name: "全部" }));
    expect(change).toHaveBeenLastCalledWith("");
    expect(
      new FormData(screen.getByRole("form") as HTMLFormElement).get("sort"),
    ).toBe("");
    await userEvent.click(trigger);
    await userEvent.click(
      screen.getByRole("option", { name: "保留字也是普通值" }),
    );
    expect(change).toHaveBeenLastCalledWith("option:");
    expect(
      new FormData(screen.getByRole("form") as HTMLFormElement).get("sort"),
    ).toBe("option:");
  });
  it("supports keyboard navigation, skips disabled items, and restores focus", async () => {
    render(
      <Select aria-label="节点" defaultValue="a">
        <option value="a">Alpha</option>
        <option value="b" disabled>
          Blocked
        </option>
        <option value="c">Charlie</option>
      </Select>,
    );
    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{End}{Enter}");
    expect(trigger).toHaveTextContent("Charlie");
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}{Home}{ArrowDown}{Enter}");
    expect(trigger).toHaveTextContent("Charlie");
  });
  it("does not dismiss its enclosing form when Escape closes the popup", async () => {
    const closed = vi.fn();
    render(
      <Dialog open title="表单" onOpenChange={closed}>
        <Select aria-label="环境">
          <option value="dev">开发</option>
          <option value="prod">生产</option>
        </Select>
      </Dialog>,
    );
    const trigger = screen.getByRole("combobox");
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "表单" })).toBeInTheDocument();
    expect(closed).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  });
  it("honors disabled fields and disabled groups", async () => {
    const { rerender } = render(
      <Select aria-label="用户" disabled>
        <option>管理员</option>
      </Select>,
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    rerender(
      <Select aria-label="用户">
        <option value="a">管理员</option>
        <optgroup label="已停用" disabled>
          <option value="b">访客</option>
        </optgroup>
      </Select>,
    );
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "访客" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
  it("resolves asynchronously loaded labels without leaking IDs or changing the value", () => {
    const change = vi.fn();
    const { rerender } = render(
      <Select aria-label="归属" value="opaque-id" onValueChange={change}>
        <option value="">请选择</option>
      </Select>,
    );
    expect(screen.getByRole("combobox")).not.toHaveTextContent("opaque-id");
    rerender(
      <Select aria-label="归属" value="opaque-id" onValueChange={change}>
        <option value="">请选择</option>
        <option value="opaque-id">Alice</option>
      </Select>,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("Alice");
    expect(change).not.toHaveBeenCalled();
  });
  it("follows controlled updates and supports typeahead without echoing value changes", async () => {
    const change = vi.fn();
    function Harness() {
      const [value, setValue] = useState("a");
      return (
        <form aria-label="节点表单">
          <Select
            name="node"
            aria-label="节点"
            value={value}
            onValueChange={(next) => {
              change(next);
              setValue(next);
            }}
          >
            <option value="a">Alpha</option>
            <option value="b">Beta</option>
          </Select>
          <button type="button" onClick={() => setValue("b")}>
            外部更新
          </button>
        </form>
      );
    }
    render(<Harness />);
    const trigger = screen.getByRole("combobox", { name: "节点" });
    await userEvent.click(screen.getByRole("button", { name: "外部更新" }));
    expect(trigger).toHaveTextContent("Beta");
    expect(
      new FormData(screen.getByRole("form") as HTMLFormElement).get("node"),
    ).toBe("b");
    expect(change).not.toHaveBeenCalled();
    await userEvent.click(trigger);
    await userEvent.keyboard("a{Enter}");
    expect(trigger).toHaveTextContent("Alpha");
    expect(change).toHaveBeenCalledExactlyOnceWith("a");
    expect(
      new FormData(screen.getByRole("form") as HTMLFormElement).get("node"),
    ).toBe("a");
  });
  it("honors native form reset for uncontrolled values", async () => {
    render(
      <form aria-label="表单">
        <Select aria-label="环境" name="env" defaultValue="dev">
          <option value="dev">开发</option>
          <option value="prod">生产</option>
        </Select>
      </form>,
    );
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "生产" }));
    expect(screen.getByRole("combobox")).toHaveTextContent("生产");
    fireEvent.reset(screen.getByRole("form"));
    expect(screen.getByRole("combobox")).toHaveTextContent("开发");
    expect(
      new FormData(screen.getByRole("form") as HTMLFormElement).get("env"),
    ).toBe("dev");
  });
});
