import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
