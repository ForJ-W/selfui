import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatContent, ChatMarkdown, ChatPage } from "./index";

const rich = `## 改动

已完成 **加粗**、*强调*、~~删除~~与 \`inline()\`。

- 第一步
- 第二步

1. 验证
2. 交付

> 保留草稿与光标

| 状态 | 说明 |
| --- | --- |
| 完成 | 可用 |

\`\`\`tsx
const view = <Chat />;
\`\`\`

[文档](https://example.com/docs)`;

describe("shared chat Markdown", () => {
  it("renders actual model text with the Lab prose and snippet components", () => {
    const { container } = render(
      <ChatPage appearance="agent">
        <ChatMarkdown text={rich} />
      </ChatPage>,
    );
    expect(
      screen.getByRole("heading", { name: "改动", level: 2 }),
    ).toBeInTheDocument();
    expect(container.querySelector("strong")).toHaveTextContent("加粗");
    expect(container.querySelector("em")).toHaveTextContent("强调");
    expect(container.querySelector("del")).toHaveTextContent("删除");
    expect(container.querySelectorAll("ul li")).toHaveLength(2);
    expect(container.querySelectorAll("ol li")).toHaveLength(2);
    expect(container.querySelector("blockquote")).toHaveTextContent("保留草稿");
    expect(screen.getByRole("table")).toHaveTextContent("状态说明完成可用");
    expect(screen.getByRole("region", { name: "代码块" })).toHaveAttribute(
      "data-variant",
      "snippet",
    );
    expect(screen.getByRole("link", { name: "文档" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
  it("keeps a semantic GFM table in its own keyboard-scrollable region", () => {
    render(
      <ChatPage appearance="agent">
        <ChatMarkdown
          text={
            "| 应用 | 访问地址 | 端口 |\n| --- | --- | --- |\n| 示例 | https://long-application-name.example.com | 8080 |"
          }
        />
      </ChatPage>,
    );
    const region = screen.getByRole("region", { name: "回复表格" });
    const table = screen.getByRole("table");
    expect(region).toHaveAttribute("data-scroll-axis", "horizontal");
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toContainElement(table);
    expect(
      screen.getByRole("columnheader", { name: "访问地址" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: "https://long-application-name.example.com",
      }),
    ).toHaveAttribute("rel", "noopener noreferrer");
  });
  it("uses one renderer during incomplete fences and retains snippet controls on updates", () => {
    const { rerender } = render(
      <ChatContent text={"开头\n\n```js\nconst a ="} format="markdown" />,
    );
    const code = screen.getByRole("region", { name: "代码块" });
    fireEvent.click(screen.getByRole("button", { name: "开启自动换行" }));
    rerender(
      <ChatContent
        text={"开头\n\n```js\nconst a = 1;\n```\n\n**完成**"}
        format="markdown"
      />,
    );
    expect(screen.getByRole("region", { name: "代码块" })).toBe(code);
    expect(
      screen.getByRole("button", { name: "关闭自动换行" }),
    ).toBeInTheDocument();
    expect(code).toHaveTextContent("const a = 1;");
    expect(screen.getByText("完成").tagName).toBe("STRONG");
  });
  it("reveals appended prose in word segments without replaying the mounted prefix", () => {
    const { container, rerender } = render(
      <ChatMarkdown streaming text="已有回复。" />,
    );
    const segments = () =>
      Array.from(container.querySelectorAll(".sf-chat-stream-word"));
    expect(segments()).toHaveLength(0);
    const paragraph = container.querySelector("p");

    rerender(<ChatMarkdown streaming text="已有回复。 Hello 世界 👩‍💻" />);
    const hello = segments().find((node) => node.textContent === "Hello");
    expect(hello).toBeDefined();
    expect(segments().some((node) => node.textContent === "👩‍💻")).toBe(true);
    expect(
      segments()
        .map((node) => node.textContent)
        .join(""),
    ).not.toContain("已有");
    rerender(
      <ChatMarkdown streaming text="已有回复。 Hello 世界 👩‍💻，继续。" />,
    );
    expect(container.querySelector("p")).toBe(paragraph);
    expect(segments()).toContain(hello);
    expect(paragraph?.textContent).toBe("已有回复。 Hello 世界 👩‍💻，继续。");

    rerender(<ChatMarkdown text="已有回复。 Hello 世界 👩‍💻，继续。" />);
    expect(container.querySelector("p")).toBe(paragraph);
    expect(segments()).toHaveLength(0);
    expect(container.querySelector("[aria-live]")).toBeNull();
  });
  it("settles replacement text and never animates code, controls or unsafe markup", () => {
    const reply = (text: string, streaming = true) => (
      <ChatContent format="markdown" text={text} streaming={streaming} />
    );
    const { container, rerender } = render(reply(""));
    const source = "## 本次回复\n\n- **第一项**\n\n```js\nconst a = 1;";
    rerender(reply(source));
    const heading = screen.getByRole("heading");
    expect(heading.querySelector(".sf-chat-stream-word")).not.toBeNull();
    expect(
      container.querySelector("li strong .sf-chat-stream-word"),
    ).not.toBeNull();
    const snippet = screen.getByRole("region", { name: "代码块" });
    fireEvent.click(screen.getByRole("button", { name: "开启自动换行" }));
    expect(snippet.querySelector(".sf-chat-stream-word")).toBeNull();
    rerender(
      reply(
        source +
          "\n```\n\n[危险](javascript:alert) ![图](https://example.com/pixel)",
        false,
      ),
    );
    expect(screen.getByRole("heading")).toBe(heading);
    expect(screen.getByRole("region", { name: "代码块" })).toBe(snippet);
    expect(screen.getByRole("button", { name: "关闭自动换行" })).toBeVisible();
    expect(container.querySelector("img, a, .sf-chat-stream-word")).toBeNull();

    rerender(reply("替换后的正文。"));
    expect(container.textContent).toBe("替换后的正文。");
    expect(container.querySelector(".sf-chat-stream-word")).toBeNull();
    rerender(reply("替换后的正文。 **新增**"));
    expect(
      container.querySelector("strong .sf-chat-stream-word"),
    ).not.toBeNull();
    rerender(reply("另一个正在运行的回复"));
    expect(container.querySelector(".sf-chat-stream-word")).toBeNull();
  });
  it("does not execute HTML, unsafe links or remote images", () => {
    const { container } = render(
      <ChatMarkdown
        text={`<script>alert(1)</script>

<img src="https://track.invalid/pixel" onerror="alert(2)">

[bad](javascript:alert%281%29) [data](data:text/html,x) [creds](https://user:pass@example.com)

![架构](https://track.invalid/image.png)

[相对](/docs) [邮件](mailto:help@example.com)`}
      />,
    );
    expect(
      container.querySelector("script, img, iframe, [onerror]"),
    ).toBeNull();
    expect(screen.queryByRole("link", { name: "bad" })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "data" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "creds" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("[图片：架构]")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "相对" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(screen.getByRole("link", { name: "邮件" })).toHaveAttribute(
      "href",
      "mailto:help@example.com",
    );
  });
  it("keeps the original fade time through Markdown reparsing and retires settled words", () => {
    let time = 100;
    const clock = vi.spyOn(performance, "now").mockImplementation(() => time);
    try {
      const { container, rerender } = render(
        <ChatMarkdown text="" streaming />,
      );
      rerender(<ChatMarkdown text="先看 **Hello" streaming />);
      expect(container.querySelector("strong")).toBeNull();
      time += 400;
      rerender(<ChatMarkdown text="先看 **Hello** &amp; 继续" streaming />);
      const word = container.querySelector<HTMLElement>(
        "strong .sf-chat-stream-word",
      );
      expect(word).toHaveTextContent("Hello");
      expect(parseFloat(word!.style.animationDelay)).toBeLessThan(-250);
      time += 1000;
      rerender(
        <ChatMarkdown text="先看 **Hello** &amp; 继续阅读。" streaming />,
      );
      expect(container.querySelector("strong .sf-chat-stream-word")).toBeNull();
      expect(container.textContent).toBe("先看 Hello & 继续阅读。");
      expect(
        container.querySelector("p > .sf-chat-stream-word"),
      ).not.toBeNull();
    } finally {
      clock.mockRestore();
    }
  });
  it("never decorates an entire pasted backlog or changes its visible text", () => {
    const { container, rerender } = render(<ChatMarkdown text="" streaming />);
    const backlog = "word ".repeat(2000) + "结束。";
    rerender(<ChatMarkdown text={backlog} streaming />);
    expect(container.textContent).toBe(backlog);
    const segments = container.querySelectorAll(".sf-chat-stream-word");
    expect(segments.length).toBeGreaterThan(0);
    expect(segments.length).toBeLessThan(500);
  });
  it("keeps plain user text backward-compatible and task boxes read-only", () => {
    const { rerender } = render(
      <ChatContent text="**用户原文**" appearance="agent" />,
    );
    expect(screen.getByText("**用户原文**")).toBeInTheDocument();
    rerender(<ChatMarkdown text={"- [x] 已检查\n- [ ] 未检查"} />);
    for (const checkbox of screen.getAllByRole("checkbox"))
      expect(checkbox).toBeDisabled();
  });
});
