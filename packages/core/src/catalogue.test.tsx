import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import * as ui from "./index";

const choices = [
  { value: "design", label: "Design" },
  { value: "build", label: "Build" },
];

it("associates field labels and invalid state with both host and local descriptions", () => {
  render(
    <>
      <span id="help">Host instructions</span>
      <ui.TextField
        label="Title"
        aria-describedby="help"
        description="Optional hint"
        error="Required value"
        required
        size="small"
      />
    </>,
  );
  const field = screen.getByRole("textbox", { name: "Title" });
  expect(field).toBeRequired();
  expect(field).toHaveAttribute("data-size", "small");
  expect(field).toHaveAttribute("aria-invalid", "true");
  expect(field).toHaveAccessibleDescription("Host instructions Required value");
  expect(screen.getByRole("alert")).toHaveTextContent("Required value");
});

it("commits an autocomplete choice with the keyboard without submitting its host form", async () => {
  const submit = vi.fn((e) => e.preventDefault());
  const picked = vi.fn();
  function Example() {
    const [value, setValue] = useState("");
    return (
      <form onSubmit={submit}>
        <ui.Autocomplete
          label="Team"
          options={choices}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            picked(next);
          }}
        />
      </form>
    );
  }
  render(<Example />);
  const input = screen.getByRole("combobox", { name: "Team" });
  await userEvent.setup().type(input, "b{ArrowDown}{Enter}");
  expect(picked).toHaveBeenLastCalledWith("build");
  expect(input).toHaveValue("build");
  expect(input).toHaveAttribute("aria-expanded", "false");
  expect(submit).not.toHaveBeenCalled();
});

it("lets users finish a bounded number and emits null only when the field is cleared", () => {
  const change = vi.fn();
  render(
    <ui.NumberField
      label="Count"
      value={20}
      min={10}
      max={90}
      onValueChange={change}
    />,
  );
  const input = screen.getByRole("spinbutton", { name: "Count" });
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "1" } });
  expect(input).toHaveValue(1);
  expect(change).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "15" } });
  expect(change).toHaveBeenLastCalledWith(15);
  fireEvent.change(input, { target: { value: "" } });
  expect(change).toHaveBeenLastCalledWith(null);
});

it("keeps radio groups independent and adds/removes unique tags within the limit", async () => {
  function Example() {
    const [choice, setChoice] = useState("design");
    const [tags, setTags] = useState(["existing"]);
    return (
      <>
        <ui.RadioGroup
          label="Team"
          options={choices}
          value={choice}
          onValueChange={setChoice}
        />
        <ui.ColorSwatchGroup
          label="Color"
          options={choices.map((item) => ({ ...item, color: "#ff0000" }))}
          value="design"
          onValueChange={() => {}}
        />
        <ui.TagInput
          label="Tags"
          value={tags}
          max={2}
          onValueChange={setTags}
        />
      </>
    );
  }
  render(<Example />);
  const user = userEvent.setup();
  await user.click(
    within(screen.getByRole("group", { name: "Team" })).getByRole("radio", {
      name: "Build",
    }),
  );
  expect(
    within(screen.getByRole("group", { name: "Color" })).getByRole("radio", {
      name: "Design",
    }),
  ).toBeChecked();
  const input = screen.getByRole("textbox", { name: "Tags" });
  await user.type(input, "existing{Enter}new{Enter}");
  expect(screen.getByRole("button", { name: "移除 new" })).toBeVisible();
  expect(input).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "移除 existing" }));
  expect(input).toBeEnabled();
});

it("filters drops, retains the host's File objects, and honors disabled and single selection", () => {
  const files = vi.fn();
  const result = render(
    <ui.FileDropzone
      label="Upload"
      accept=".txt, "
      multiple={false}
      onFiles={files}
    />,
  );
  const a = new File(["a"], "report.txt", { type: "text/plain" });
  const b = new File(["b"], "other.txt", { type: "text/plain" });
  const rejected = new File(["x"], "report.jpg", { type: "image/jpeg" });
  fireEvent.drop(screen.getByRole("group", { name: "Upload" }), {
    dataTransfer: { files: [rejected, a, b] },
  });
  expect(files).toHaveBeenLastCalledWith([a]);
  result.rerender(
    <ui.FileDropzone
      label="Upload"
      accept=".txt, "
      multiple={false}
      disabled
      onFiles={files}
    />,
  );
  fireEvent.drop(screen.getByRole("group", { name: "Upload" }), {
    dataTransfer: { files: [b] },
  });
  expect(files).toHaveBeenCalledTimes(1);
});

it("resets the picker after selection and removes the intended duplicate from SelectedFiles", async () => {
  const onFiles = vi.fn();
  const onRemove = vi.fn();
  const a = new File(["a"], "same.txt", { lastModified: 1 });
  render(
    <>
      <ui.FilePicker label="Choose" onFiles={onFiles} />
      <ui.SelectedFiles files={[a, a]} onRemove={onRemove} />
    </>,
  );
  const user = userEvent.setup();
  const input = screen.getByLabelText("Choose", { selector: "input" });
  await user.upload(input, a);
  await user.upload(input, a);
  expect(onFiles).toHaveBeenCalledTimes(2);
  await user.click(screen.getAllByRole("button", { name: "移除 same.txt" })[1]);
  expect(onRemove).toHaveBeenCalledWith(1);
});

it("renders semantic table headers and dismisses a tooltip without losing trigger focus", async () => {
  render(
    <>
      <ui.DataTable
        caption="Records"
        rows={[{ name: "Alpha" }]}
        columns={[{ id: "name", header: "Name", cell: (row) => row.name }]}
      />
      <ui.Tooltip content="Save a copy">
        <button>Save</button>
      </ui.Tooltip>
    </>,
  );
  const table = screen.getByRole("table", { name: "Records" });
  expect(
    within(table).getByRole("columnheader", { name: "Name" }),
  ).toHaveAttribute("scope", "col");
  expect(within(table).getByRole("cell", { name: "Alpha" })).toBeVisible();
  const trigger = screen.getByRole("button", { name: "Save" });
  act(() => trigger.focus());
  expect(screen.getByRole("tooltip")).toHaveTextContent("Save a copy");
  expect(trigger).toHaveAccessibleDescription("Save a copy");
  fireEvent.keyDown(trigger, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

it("keeps popover content interactive and returns focus on Escape", async () => {
  const click = vi.fn();
  render(
    <ui.Popover label="Actions" trigger={<button>Show</button>}>
      <button onClick={click}>Copy</button>
    </ui.Popover>,
  );
  const user = userEvent.setup();
  const trigger = screen.getByRole("button", { name: "Show" });
  await user.click(trigger);
  const popover = screen.getByRole("dialog", { name: "Actions" });
  await user.click(within(popover).getByRole("button", { name: "Copy" }));
  expect(click).toHaveBeenCalledOnce();
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(
      screen.queryByRole("dialog", { name: "Actions" }),
    ).not.toBeInTheDocument(),
  );
  expect(trigger).toHaveFocus();
});

it("updates the visible gallery slide and prevents concurrent infinite-list loads", async () => {
  let finish!: () => void;
  const load = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const tree = render(
    <ui.InfiniteList hasMore onLoadMore={load}>
      First row
    </ui.InfiniteList>,
  );
  const more = screen.getByRole("button", { name: "加载更多" });
  fireEvent.click(more);
  fireEvent.click(more);
  expect(load).toHaveBeenCalledOnce();
  expect(more).toBeDisabled();
  await act(async () => {
    finish();
  });
  expect(more).toBeEnabled();
  tree.unmount();
  render(
    <ui.ImageViewer
      open
      onOpenChange={() => {}}
      images={[
        { src: "a.png", alt: "Alpha" },
        { src: "b.png", alt: "Beta" },
      ]}
    />,
  );
  expect(screen.getByRole("img", { name: "Alpha" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "下一张" }));
  expect(screen.getByRole("img", { name: "Beta" })).toBeVisible();
});

it("stacks independent notices and serializes confirmation without losing the retryable request", async () => {
  const confirm = vi
    .fn()
    .mockRejectedValueOnce(new Error("test failure"))
    .mockResolvedValue(undefined);
  const user = userEvent.setup();
  render(
    <ui.FeedbackProvider>
      <button
        onClick={() => {
          ui.feedbackNotification.create({ title: "Notice A", duration: 0 });
          ui.feedbackNotification.create({ title: "Notice B", duration: 0 });
          ui.feedbackDialog.show({
            title: "First request",
            onConfirm: confirm,
          });
          ui.feedbackDialog.show({ title: "Second request" });
        }}
      >
        Start
      </button>
    </ui.FeedbackProvider>,
  );
  await user.click(screen.getByRole("button", { name: "Start" }));
  expect(screen.getByText("Notice A")).toBeInTheDocument();
  expect(screen.getByText("Notice B")).toBeInTheDocument();
  const first = screen.getByRole("dialog", { name: "First request" });
  expect(
    screen.queryByRole("dialog", { name: "Second request" }),
  ).not.toBeInTheDocument();
  await user.click(within(first).getByRole("button", { name: "确定" }));
  expect(await within(first).findByRole("alert")).toHaveTextContent(
    "操作未完成",
  );
  await user.click(within(first).getByRole("button", { name: "确定" }));
  expect(
    await screen.findByRole("dialog", { name: "Second request" }),
  ).toBeVisible();
  expect(confirm).toHaveBeenCalledTimes(2);
});
