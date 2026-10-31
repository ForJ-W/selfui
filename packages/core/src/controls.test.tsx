import { useState, createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Input, Textarea, SegmentedControl, Breadcrumbs, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "./index";

describe("shared host controls", () => {
  it("keeps the ref and native directory-picker attributes on hidden file inputs", () => {
    const ref = createRef<HTMLInputElement>();
    const view = render(<Input ref={ref} type="file" hidden multiple webkitdirectory="" />);
    expect(ref.current).toBe(view.container.querySelector("input"));
    expect(ref.current).toHaveAttribute("type", "file");
    expect(ref.current).toHaveAttribute("webkitdirectory", "");
    expect(ref.current).toHaveAttribute("multiple");
    expect(ref.current).not.toBeVisible();
  });
  it("keeps textarea controlled, forwards native attributes and the React 19 ref", async () => {
    const ref = createRef<HTMLTextAreaElement>();
    function Editor() {
      const [value, setValue] = useState("initial");
      return <Textarea ref={ref} aria-label="Source" value={value} rows={8} size="large"
        aria-invalid aria-describedby="problem" onChange={event => setValue(event.target.value)} />;
    }
    render(<Editor />);
    const input = screen.getByRole("textbox", { name: "Source" });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute("rows", "8");
    expect(input).toHaveAttribute("data-size", "large");
    expect(input).toHaveAttribute("aria-describedby", "problem");
    await userEvent.clear(input);
    await userEvent.type(input, "line 1{enter}line 2");
    expect(input).toHaveValue("line 1\nline 2");
  });
  it("does not submit the surrounding form and respects disabled filter options", async () => {
    const onSubmit = vi.fn(event => event.preventDefault());
    function Filters() {
      const [value, setValue] = useState("all");
      return <form onSubmit={onSubmit}><SegmentedControl label="Status" value={value} onValueChange={setValue}
        options={[{value: "all", label: "All"}, {value: "active", label: "Active"}, {value: "blocked", label: "Blocked", disabled: true}]} /></form>;
    }
    render(<Filters />);
    const group = within(screen.getByRole("group", { name: "Status" }));
    await userEvent.click(group.getByRole("button", { name: "Active" }));
    expect(group.getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");
    expect(group.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(group.getByRole("button", { name: "Blocked" }));
    expect(group.getByRole("button", { name: "Blocked" })).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("disables every filter when the group is disabled", () => {
    render(<SegmentedControl label="Busy" value="all" onValueChange={vi.fn()} disabled options={[{value:"all",label:"All"}]} />);
    expect(screen.getByRole("button", {name:"All"})).toBeDisabled();
  });
  it("draws the selection as one highlight that follows the pressed option", async () => {
    const user = userEvent.setup();
    function Filters() {
      const [value, setValue] = useState("all");
      return <SegmentedControl label="Status" value={value} onValueChange={setValue}
        options={[{value:"all",label:"All"},{value:"active",label:"Active"}]} />;
    }
    const view = render(<Filters />);
    const group = view.container.querySelector(".ui-segmented") as HTMLElement;
    const thumb = group.querySelector(".ui-segmented-thumb") as HTMLElement;

    expect(thumb).toHaveAttribute("aria-hidden", "true");
    expect(group).toHaveAttribute("data-sliding");
    expect(thumb.style.opacity).toBe("1");

    // The highlight, not the button, carries the selected surface.
    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");
    expect(group.querySelectorAll(".ui-segmented-thumb")).toHaveLength(1);
  });
  it("marks the current breadcrumb and delegates navigation to the host", async () => {
    const onSelect = vi.fn();
    render(<Breadcrumbs label="Path" items={[{id:"root",label:"Root",onSelect},{id:"leaf",label:"Leaf"}]} />);
    const nav = within(screen.getByRole("navigation", {name:"Path"}));
    expect(nav.getByText("Leaf")).toHaveAttribute("aria-current", "page");
    await userEvent.click(nav.getByRole("button", {name:"Root"}));
    expect(onSelect).toHaveBeenCalledOnce();
  });
  it("preserves semantic table headers, caption, row scopes, cells and native attributes", () => {
    render(<Table aria-label="Resources"><TableCaption>Snapshot</TableCaption><TableHeader><TableRow>
      <TableHead>Name</TableHead><TableHead>State</TableHead></TableRow></TableHeader><TableBody><TableRow>
      <TableHead scope="row">Primary</TableHead><TableCell colSpan={2}>Ready</TableCell></TableRow></TableBody></Table>);
    const table = within(screen.getByRole("table", {name:"Resources"}));
    expect(table.getByRole("columnheader", {name:"Name"})).toHaveAttribute("scope","col");
    expect(table.getByRole("rowheader", {name:"Primary"})).toHaveAttribute("scope","row");
    expect(table.getByRole("cell", {name:"Ready"})).toHaveAttribute("colspan","2");
    expect(table.getByText("Snapshot").tagName).toBe("CAPTION");
  });
});
