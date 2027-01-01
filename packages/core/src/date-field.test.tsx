import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateField, parseDay, type DateFieldProps } from "./date-field";
import { Dialog } from "./index";

function Harness(props: DateFieldProps) {
  const [value, setValue] = useState<Date | null>(props.defaultValue ?? null);
  return (
    <>
      <DateField
        aria-label="开始日期"
        {...props}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          props.onValueChange?.(next);
        }}
      />
      <output aria-label="当前值">
        {value
          ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`
          : "空"}
      </output>
    </>
  );
}

describe("DateField", () => {
  it("parses only real calendar days", () => {
    expect(parseDay("2026-10-01")?.getDate()).toBe(1);
    expect(parseDay("2026-02-30")).toBeNull();
    expect(parseDay("2026-13-01")).toBeNull();
    expect(parseDay("tomorrow")).toBeNull();
  });

  it("opens a library calendar instead of a native picker and selects a day", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Harness defaultValue={new Date(2026, 9, 15)} onValueChange={onValueChange} />);

    expect(screen.getByRole("combobox", { name: "开始日期" })).toHaveValue(
      "2026-10-15",
    );
    await user.click(screen.getByRole("button", { name: "选择日期" }));
    const calendar = screen.getByRole("dialog", { name: "选择日期" });
    expect(
      screen.getByRole("combobox", { name: "开始日期" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(
      calendar.querySelector('[aria-pressed="true"]'),
    ).toHaveAttribute("aria-label", "2026-10-15");

    await user.click(screen.getByRole("button", { name: "2026-10-03" }));
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 9, 3));
    expect(screen.getByRole("combobox", { name: "开始日期" })).toHaveValue(
      "2026-10-03",
    );
    expect(screen.getByLabelText("当前值")).toHaveTextContent("2026-10-03");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("walks the calendar with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Harness defaultValue={new Date(2026, 9, 15)} />);
    await user.click(screen.getByRole("button", { name: "选择日期" }));

    // The selected day takes focus, so the arrow keys move from it.
    expect(screen.getByRole("button", { name: "2026-10-15" })).toHaveFocus();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("button", { name: "2026-10-23" })).toHaveFocus();
    await user.keyboard("{PageUp}");
    expect(screen.getByRole("button", { name: "2026-09-23" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("combobox", { name: "开始日期" })).toHaveValue(
      "2026-09-23",
    );
  });

  it("moves the focused day with the month arrows", async () => {
    const user = userEvent.setup();
    render(<Harness defaultValue={new Date(2026, 9, 15)} />);
    await user.click(screen.getByRole("button", { name: "选择日期" }));

    await user.click(screen.getByRole("button", { name: "下个月" }));
    expect(screen.getByRole("button", { name: "2026-11-15" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "上个月" }));
    expect(screen.getByRole("button", { name: "2026-10-15" })).toHaveFocus();
  });

  it("accepts typed dates and restores the last valid one otherwise", async () => {
    const user = userEvent.setup();
    render(<Harness defaultValue={new Date(2026, 9, 15)} />);
    const input = screen.getByRole("combobox", { name: "开始日期" });

    await user.clear(input);
    await user.type(input, "2027-01-09");
    await user.tab();
    expect(screen.getByLabelText("当前值")).toHaveTextContent("2027-01-09");

    await user.clear(input);
    await user.type(input, "2027-02-31");
    await user.tab();
    expect(input).toHaveValue("2027-01-09");
  });

  it("rejects typed dates outside min/max and disables today when it is out of range", async () => {
    const user = userEvent.setup();
    render(
      <Harness
        defaultValue={new Date(2026, 9, 15)}
        min={new Date(2026, 9, 10)}
        max={new Date(2026, 9, 20)}
      />,
    );
    const input = screen.getByRole("combobox", { name: "开始日期" });

    await user.clear(input);
    await user.type(input, "2026-10-21");
    await user.tab();
    expect(input).toHaveValue("2026-10-15");
    expect(screen.getByLabelText("当前值")).toHaveTextContent("2026-10-15");

    await user.click(screen.getByRole("button", { name: "选择日期" }));
    expect(screen.getByRole("button", { name: "今天" })).toBeDisabled();
  });
  it("closes on Escape, returns focus to the field and respects min/max", async () => {
    const user = userEvent.setup();
    render(
      <Harness
        defaultValue={new Date(2026, 9, 15)}
        min={new Date(2026, 9, 10)}
        max={new Date(2026, 9, 20)}
      />,
    );
    await user.click(screen.getByRole("button", { name: "选择日期" }));
    expect(screen.getByRole("button", { name: "2026-10-09" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "2026-10-21" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "2026-10-15" })).toBeEnabled();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("combobox", { name: "开始日期" })).toHaveFocus();
  });

  it("clears the value and mirrors it into a hidden form field", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Harness name="start" defaultValue={new Date(2026, 9, 15)} />,
    );
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]');
    expect(hidden).toHaveValue("2026-10-15");

    await user.click(screen.getByRole("button", { name: "选择日期" }));
    await user.click(screen.getByRole("button", { name: "清除" }));
    expect(screen.getByRole("combobox", { name: "开始日期" })).toHaveValue("");
    expect(screen.getByLabelText("当前值")).toHaveTextContent("空");
    expect(
      container.querySelector<HTMLInputElement>('input[type="hidden"]'),
    ).toHaveValue("");
  });

  it("closes only the calendar on Escape and selects dates when rendered inside Dialog", async () => {
    const user = userEvent.setup();
    function DialogHarness() {
      const [open, setOpen] = useState(true);
      return (
        <Dialog open={open} onOpenChange={setOpen} title="编辑日程">
          <Harness defaultValue={new Date(2026, 9, 15)} />
        </Dialog>
      );
    }
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: "选择日期" }));
    expect(screen.getByRole("dialog", { name: "选择日期" })).toBeVisible();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "选择日期" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "编辑日程" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "选择日期" }));
    await user.click(screen.getByRole("button", { name: "2026-10-03" }));
    expect(screen.getByRole("dialog", { name: "编辑日程" })).toBeVisible();
    expect(screen.getByLabelText("当前值")).toHaveTextContent("2026-10-03");
  });

  it("commits a pending typed draft synchronously before opening the calendar", async () => {
    const user = userEvent.setup();
    render(<Harness defaultValue={new Date(2026, 9, 15)} />);
    const input = screen.getByRole("combobox", { name: "开始日期" });

    await user.clear(input);
    await user.type(input, "2027-05-12");
    await user.click(screen.getByRole("button", { name: "选择日期" }));

    expect(
      screen.getByRole("button", { name: "2027-05-12" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("当前值")).toHaveTextContent("2027-05-12");
  });
});
