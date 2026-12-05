import { useState } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, it, expect, vi } from "vitest";
import { FormDialog, SecretDialog } from "./index";

afterEach(async () => {
  // Radix focus scopes restore focus in a zero-delay task. Let that task finish
  // while jsdom is still alive, then flush anything cleanup schedules.
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  cleanup();
  await new Promise((resolve) => window.setTimeout(resolve, 0));
});
describe("shared production form", () => {
  it("preserves disabled immutable fields and validates required confirmation", async () => {
    const save = vi.fn();
    render(
      <FormDialog
        title="编辑"
        onClose={() => {}}
        onSubmit={save}
        fields={[
          {
            name: "id",
            label: "ID",
            value: "bound-site",
            disabled: true,
            required: true,
          },
          {
            name: "confirm",
            label: "确认风险",
            type: "checkbox",
            required: true,
          },
        ]}
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "确认风险" });
    expect(checkbox.closest(".ui-checkbox-field")).not.toBeNull();
    expect(screen.getAllByText("确认风险")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("请先确认此项");
    expect(checkbox).toHaveAttribute("name", "confirm");
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(save).toHaveBeenCalledWith({ id: "bound-site", confirm: true });
  });
  it("keeps review data and submits only after final confirmation", async () => {
    const save = vi.fn();
    render(
      <FormDialog
        title="创建"
        onClose={() => {}}
        onSubmit={save}
        review
        fields={[
          { name: "name", label: "名称", value: "test", required: true },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "下一步" }));
    expect(save).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByLabelText("名称")).toHaveValue("test");
    await userEvent.click(screen.getByRole("button", { name: "下一步" }));
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(save).toHaveBeenCalledOnce();
  });
  it("retains a one-time value until explicitly acknowledged", async () => {
    function Harness() {
      const [secret, setSecret] = useState("ONE_TIME");
      return secret ? (
        <SecretDialog
          title="密钥"
          value={secret}
          onClose={() => setSecret("")}
        />
      ) : null;
    }
    render(<Harness />);
    await userEvent.keyboard("{Escape}");
    expect(screen.getByText("ONE_TIME")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "我已保存" }));
    expect(screen.queryByText("ONE_TIME")).not.toBeInTheDocument();
  });
});

it("keeps custom select values through RHF validation, review and immutable controls", async () => {
  const save = vi.fn();
  render(
    <FormDialog
      title="配置"
      onClose={() => {}}
      onSubmit={save}
      review
      fields={[
        {
          name: "site",
          label: "站点",
          type: "select",
          value: "",
          required: true,
          options: [
            { value: "", label: "选择站点" },
            { value: "one", label: "香港节点" },
          ],
        },
        {
          name: "role",
          label: "角色",
          type: "select",
          value: "admin",
          disabled: true,
          options: [{ value: "admin", label: "管理员" }],
        },
      ]}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "下一步" }));
  expect(save).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent("请填写站点");
  expect(screen.getByRole("combobox", { name: "站点" })).toHaveFocus();
  expect(screen.getByRole("combobox", { name: "站点" })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(screen.getByRole("combobox", { name: "角色" })).toBeDisabled();
  await userEvent.click(screen.getByRole("combobox", { name: "站点" }));
  await userEvent.click(screen.getByRole("option", { name: "香港节点" }));
  await userEvent.click(screen.getByRole("button", { name: "下一步" }));
  await userEvent.click(screen.getByRole("button", { name: "上一步" }));
  expect(screen.getByRole("combobox", { name: "站点" })).toHaveTextContent(
    "香港节点",
  );
  await userEvent.click(screen.getByRole("button", { name: "下一步" }));
  await userEvent.click(screen.getByRole("button", { name: "保存" }));
  expect(save).toHaveBeenCalledWith({ site: "one", role: "admin" });
});

describe("form schema compatibility", () => {
  it("keeps required and pattern messages, optional blanks and hidden values", async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    render(
      <FormDialog
        title="校验字段"
        onClose={() => {}}
        onSubmit={save}
        fields={[
          { name: "name", label: "名称", value: "   ", required: true },
          {
            name: "code",
            label: "代号",
            value: "invalid",
            pattern: /^[A-Z]{2}$/,
            hint: "使用两个大写字母",
          },
          { name: "optional", label: "选填", value: "", pattern: /^\d+$/ },
          {
            name: "hidden",
            label: "隐藏字段",
            value: "preserved-hidden",
            required: true,
            pattern: /^not-matching$/,
            show: () => false,
          },
        ]}
      />,
    );
    expect(screen.queryByLabelText("隐藏字段")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(save).not.toHaveBeenCalled();
    expect(
      screen.getAllByRole("alert").map((alert) => alert.textContent),
    ).toEqual(["请填写名称", "使用两个大写字母"]);
    await waitFor(() => expect(screen.getByLabelText("名称")).toHaveFocus());
    await user.clear(screen.getByLabelText("名称"));
    await user.type(screen.getByLabelText("名称"), "Alice");
    await user.clear(screen.getByLabelText("代号"));
    await user.type(screen.getByLabelText("代号"), "AB");
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(save).toHaveBeenCalledExactlyOnceWith({
      name: "Alice",
      code: "AB",
      optional: "",
      hidden: "preserved-hidden",
    });
  });

  it.each(["-1", "11", "1.5"])(
    "rejects out-of-range or non-integer numeric input %s before submission",
    async (value) => {
      const user = userEvent.setup();
      const save = vi.fn();
      render(
        <FormDialog
          title="数值校验"
          onClose={() => {}}
          onSubmit={save}
          fields={[
            {
              name: "count",
              label: "数量",
              type: "number",
              value,
              min: 0,
              max: 10,
            },
          ]}
        />,
      );
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(save).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent("数值超出允许范围");
      await waitFor(() => expect(screen.getByLabelText("数量")).toHaveFocus());
      await user.clear(screen.getByLabelText("数量"));
      await user.type(screen.getByLabelText("数量"), "5");
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(save).toHaveBeenCalledExactlyOnceWith({ count: "5" });
    },
  );

  it("accepts a bounded fraction when step is explicitly any", async () => {
    const save = vi.fn();
    render(
      <FormDialog
        title="小数校验"
        onClose={() => {}}
        onSubmit={save}
        fields={[
          {
            name: "ratio",
            label: "比例",
            type: "number",
            value: "2.5",
            min: 0,
            max: 3,
            step: "any",
          },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(save).toHaveBeenCalledExactlyOnceWith({ ratio: "2.5" });
  });

  it("rejects a disabled dynamic option and accepts its available replacement", async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    render(
      <FormDialog
        title="动态选项"
        onClose={() => {}}
        onSubmit={save}
        fields={[
          { name: "mode", label: "模式", value: "restricted", disabled: true },
          {
            name: "target",
            label: "目标",
            type: "select",
            value: "old",
            options: (values) => [
              {
                value: "old",
                label: "旧选项",
                disabled: values.mode === "restricted",
              },
              { value: "new", label: "可用选项" },
            ],
          },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("请选择可用选项");
    await user.click(screen.getByRole("combobox", { name: "目标" }));
    await user.click(screen.getByRole("option", { name: "可用选项" }));
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(save).toHaveBeenCalledExactlyOnceWith({
      mode: "restricted",
      target: "new",
    });
  });
});
