import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { FormDialog, SecretDialog } from "./application";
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
    await userEvent.click(screen.getByRole("button", { name: "保存" }));
    expect(save).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("checkbox", { name: "确认风险" }));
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
