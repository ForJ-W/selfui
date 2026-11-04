import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Button,
  Disclosure,
  CodeEditor,
  Table,
  TableHeader,
  TableRow,
  TableHead,
} from "@selfui/core";
import {
  AppShell,
  ChatComposer,
  ChatContent,
  ChatWorkspace,
  RecordList,
  RecordRow,
  ResourceIcon,
  ResourceWorkspace,
  SandboxPreview,
  MetadataSummary,
} from "./index";

afterEach(() => vi.unstubAllGlobals());
describe("shared workspace patterns", () => {
  it("submits Enter but not Shift+Enter or an unfinished IME composition", () => {
    const submit = vi.fn((event) => event.preventDefault());
    const { container } = render(
      <ChatComposer
        aria-label="消息"
        onSubmit={submit}
        onValueChange={() => {}}
        trailing={<Button type="submit">发送</Button>}
      />,
    );
    const request = vi
      .spyOn(container.querySelector("form")!, "requestSubmit")
      .mockImplementation(() => {
        submit({ preventDefault() {} });
      });
    const input = screen.getByRole("textbox", { name: "消息" });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    expect(request).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(request).toHaveBeenCalledOnce();
  });
  it("keeps composer controlled and disabled during a business operation", async () => {
    function Harness() {
      const [text, setText] = useState("");
      return (
        <ChatComposer
          aria-label="消息"
          value={text}
          onValueChange={setText}
          onSubmit={(e) => e.preventDefault()}
        />
      );
    }
    const view = render(<Harness />);
    await userEvent.type(screen.getByRole("textbox"), "hello");
    expect(screen.getByRole("textbox")).toHaveValue("hello");
    view.rerender(
      <ChatComposer
        disabled
        aria-label="消息"
        onValueChange={() => {}}
        onSubmit={(e) => e.preventDefault()}
      />,
    );
    expect(screen.getByRole("textbox")).toBeDisabled();
  });
  it("renders untrusted prose and fenced HTML without interpreting it", () => {
    const { container } = render(
      <ChatContent
        text={
          "<img src=x onerror=alert(1)>\n```html\n<script>alert(1)</script>\n```"
        }
      />,
    );
    expect(container.querySelector("img,script")).toBeNull();
    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeVisible();
    expect(screen.getByText("<script>alert(1)</script>")).toBeVisible();
  });
  it("only enables frame scripts/forms explicitly, never same-origin privileges", () => {
    const view = render(<SandboxPreview title="静态" srcDoc="<h1>demo</h1>" />);
    expect(screen.getByTitle("静态")).toHaveAttribute("sandbox", "");
    view.rerender(
      <SandboxPreview executable title="运行" srcDoc="<h1>demo</h1>" />,
    );
    expect(screen.getByTitle("运行")).toHaveAttribute(
      "sandbox",
      "allow-scripts allow-forms",
    );
    expect(screen.getByTitle("运行").getAttribute("sandbox")).not.toContain(
      "same-origin",
    );
    expect(screen.getByTitle("运行")).toHaveAttribute(
      "referrerpolicy",
      "no-referrer",
    );
  });
  it("supports a keyboard-operable native disclosure without consumer markup", async () => {
    const { container } = render(
      <Disclosure summary="工具操作">结果</Disclosure>,
    );
    await userEvent.click(screen.getByText("工具操作"));
    expect(container.querySelector("details")).toHaveAttribute("open");
    await userEvent.click(screen.getByText("工具操作"));
    expect(container.querySelector("details")).not.toHaveAttribute("open");
  });
  it("keeps record actions independent of the primary detail action", async () => {
    const open = vi.fn(),
      more = vi.fn();
    render(
      <RecordList>
        <RecordRow
          title="记录"
          label="查看记录"
          onOpen={open}
          icon={<span>icon</span>}
          status="有效"
          actions={<Button onClick={more}>更多</Button>}
        />
      </RecordList>,
    );
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    expect(more).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "查看记录" }));
    expect(open).toHaveBeenCalledOnce();
  });
  it("uses explicit table widths and a shared plaintext editor instead of host CSS", () => {
    render(
      <>
        <Table minWidth="wide">
          <TableHeader>
            <TableRow>
              <TableHead width="compact">Type</TableHead>
            </TableRow>
          </TableHeader>
        </Table>
        <CodeEditor
          aria-label="Source"
          value="safe <html>"
          onChange={() => {}}
        />
      </>,
    );
    expect(screen.getByRole("table")).toHaveAttribute("data-min-width", "wide");
    expect(screen.getByRole("columnheader")).toHaveAttribute(
      "data-width",
      "compact",
    );
    expect(screen.getByRole("textbox")).toHaveClass("ui-code-editor");
    expect(screen.getByRole("textbox")).toHaveValue("safe <html>");
  });
  it("keeps labeled metadata summaries exposed as regions", () => {
    render(<MetadataSummary aria-label="状态">Ready</MetadataSummary>);
    expect(screen.getByRole("region", { name: "状态" })).toHaveTextContent(
      "Ready",
    );
  });
  it("opts into shell layout and resource workspace explicitly without product selectors", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
      })),
    );
    const { container } = render(
      <AppShell
        brand="Example"
        logo="/mark.svg"
        user="A"
        links={[]}
        onLogout={async () => {}}
        layout="chat"
        content="workspace"
        showBrandName
        logoShape="square"
      >
        <ChatWorkspace artifactOpen>
          <ResourceWorkspace>
            <ResourceIcon tone="folder">F</ResourceIcon>
          </ResourceWorkspace>
        </ChatWorkspace>
      </AppShell>,
    );
    expect(container.querySelector(".sf-shell")).toHaveAttribute(
      "data-layout",
      "chat",
    );
    expect(container.querySelector(".sf-shell")).toHaveAttribute(
      "data-content",
      "workspace",
    );
    expect(container.querySelector(".sf-brand-name")).toHaveTextContent(
      "Example",
    );
    expect(container.querySelector(".sf-chat-workspace")).toHaveAttribute(
      "data-source",
      "open",
    );
    expect(container.querySelector(".sf-resource-icon")).toHaveClass("folder");
  });
});
