import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ChatCommandOutput } from "./index";

it.each([
  { name: "one-line result", output: "4 passed" },
  { name: "multiline result", output: "RUN suite\n✓ one\n✓ two\n\n4 passed" },
  { name: "empty result", output: "" },
  {
    name: "long lines and logs",
    output: Array.from(
      { length: 100 },
      (_, i) => `${i}: ${"log ".repeat(100)}`,
    ).join("\n"),
  },
  {
    name: "unmodified terminal line endings",
    output: "RUN suite\r\n4 passed\r\n\r\n",
  },
])(
  "keeps $name and its exit status in the same output row without mixing their text",
  ({ output }) => {
    const { container } = render(
      <ChatCommandOutput command="pnpm test" output={output} exitCode={0} />,
    );
    const row = container.querySelector(".sf-chat-command-output-wrap");
    const viewport = screen.getByLabelText("命令和输出文本");
    const status = container.querySelector(".sf-chat-exit");
    expect(status).toHaveTextContent("成功");
    expect(status?.parentElement).toBe(row);
    expect(viewport.parentElement?.parentElement).toBe(row);
    expect(viewport).not.toContainElement(status as HTMLElement);
    expect(
      container.querySelector(".sf-chat-command > .sf-chat-exit"),
    ).toBeNull();
    expect(viewport.querySelector("pre")?.textContent).toBe(output || "无输出");
    if (output) {
      const copy = screen.getByRole("button", { name: "复制命令输出" });
      expect(
        copy.closest(".sf-chat-command-output-actions")?.parentElement,
      ).toBe(row);
      expect(status).not.toContainElement(copy);
      expect(viewport).not.toContainElement(copy);
    } else {
      expect(screen.queryByRole("button", { name: "复制命令输出" })).toBeNull();
    }
  },
);

it.each(["running", "waiting"] as const)(
  "updates the existing %s live status without adding a footer",
  (status) => {
    const { container, rerender } = render(
      <ChatCommandOutput command="pnpm test" output="" status={status} />,
    );
    const label = container.querySelector(".sf-chat-exit-status");
    expect(label).toBeEmptyDOMElement();
    expect(label).toHaveAttribute("aria-live", "polite");
    expect(label?.parentElement).toHaveAttribute("data-status", status);
    rerender(
      <ChatCommandOutput command="pnpm test" output="4 passed" exitCode={0} />,
    );
    expect(container.querySelector(".sf-chat-exit-status")).toBe(label);
    expect(label).toHaveTextContent("成功");
    expect(label?.parentElement?.parentElement).toHaveClass(
      "sf-chat-command-output-wrap",
    );
  },
);

it.each([
  { status: "complete", exitCode: 1, expected: "退出码 1", success: false },
  { status: "error", exitCode: undefined, expected: "失败", success: false },
  {
    status: "stopped",
    exitCode: undefined,
    expected: "已停止",
    success: false,
  },
  { status: "running", exitCode: 0, expected: "成功", success: true },
] as const)(
  "keeps terminal state $expected accurate in the compact output row",
  ({ status, exitCode, expected, success }) => {
    const { container } = render(
      <ChatCommandOutput
        command="pnpm test"
        output="last line"
        status={status}
        exitCode={exitCode}
      />,
    );
    const label = container.querySelector(".sf-chat-exit-status");
    expect(label).toHaveTextContent(expected);
    expect(label?.parentElement?.parentElement).toHaveClass(
      "sf-chat-command-output-wrap",
    );
    expect(Boolean(label?.querySelector("svg"))).toBe(success);
    if (!success) expect(label).not.toHaveTextContent("成功");
    if (exitCode === undefined) expect(label).not.toHaveTextContent("退出码");
  },
);
