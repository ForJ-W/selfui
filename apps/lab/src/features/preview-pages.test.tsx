import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient } from "@tanstack/react-query";
import { ToastProvider } from "@selfui/core";
import { DemoProvider } from "../data/context";
import { DemoRepository } from "../data/demo-repository";
import { AppsPage } from "./zuo/Zuo";
import { SitesPage } from "./zuo/Sites";
import { FilesPage } from "./cun/Cun";
describe("interactive product previews", () => {
  let repo: DemoRepository;
  let client: QueryClient;
  beforeEach(() => {
    vi.useFakeTimers();
    repo = new DemoRepository();
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });
  afterEach(() => {
    cleanup();
    client.clear();
    repo.dispose();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  async function mount(page: React.ReactNode, path: string) {
    render(
      <MemoryRouter initialEntries={[path]}>
        <DemoProvider repository={repo} client={client}>
          <ToastProvider>{page}</ToastProvider>
        </DemoProvider>
      </MemoryRouter>,
    );
    await act(() => vi.advanceTimersByTimeAsync(400));
  }
  it("shows concise app headers and functional environment filters", async () => {
    await mount(<AppsPage />, "/zuo/apps");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByText("WORKSPACES")).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("环境"), { key: "Enter" });
    fireEvent.click(screen.getByRole("option", { name: "测试" }));
    expect(
      screen.getByRole("button", { name: "查看 资源中转" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "查看 文档服务" }),
    ).not.toBeInTheDocument();
  });
  it("reviews a new application before creating it and retains values on back", async () => {
    await mount(<AppsPage />, "/zuo/apps");
    fireEvent.click(screen.getByRole("button", { name: "创建应用" }));
    fireEvent.change(screen.getByLabelText("应用名称"), {
      target: { value: "预览验证" },
    });
    fireEvent.change(screen.getByLabelText("容器镜像"), {
      target: { value: "nginx:alpine" },
    });
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "下一步" })),
    );
    expect(
      screen.getByRole("button", { name: "确认并模拟部署" }),
    ).toBeInTheDocument();
    expect(repo.peek("apps")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByLabelText("应用名称")).toHaveValue("预览验证");
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "下一步" })),
    );
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "确认并模拟部署" })),
    );
    await act(() => vi.advanceTimersByTimeAsync(900));
    expect(repo.peek("apps")[0]).toMatchObject({
      name: "预览验证",
      status: "DEPLOYING",
    });
  });
  it("does not bind a pending site when switching installation previews", async () => {
    await mount(<SitesPage />, "/zuo/sites?detail=site-pending&tab=install");
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Linux" }));
    expect(
      within(dialog).getByRole("button", { name: "Linux" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      repo.peek("sites").find((s) => s.id === "site-pending")?.runtime,
    ).toBe("");
  });
  it("shows an inline desktop inspector and queues a simulated download", async () => {
    await mount(<FilesPage />, "/cun/files");
    fireEvent.click(
      screen.getByRole("button", { name: "查看 release-notes.md" }),
    );
    const inspector = screen.getByRole("complementary", { name: "文件详情" });
    expect(within(inspector).getByText("示例内容")).toBeInTheDocument();
    fireEvent.click(
      within(inspector).getByRole("button", { name: "模拟下载" }),
    );
    expect(repo.getTransfers()[0]).toMatchObject({
      name: "release-notes.md",
      direction: "download",
    });
  });
  it("makes the scrollable file preview a named keyboard focus target", async () => {
    await mount(<FilesPage />, "/cun/files?detail=file-release");
    const preview = screen.getByRole("region", {
      name: "release-notes.md 内容预览",
    });
    expect(preview).toHaveAttribute("tabindex", "0");
    preview.focus();
    expect(preview).toHaveFocus();
    expect(preview).toHaveTextContent("归档过期分享链接");
  });
  it("moves a selected file using the batch toolbar", async () => {
    await mount(<FilesPage />, "/cun/files");
    fireEvent.click(
      screen.getByRole("checkbox", { name: "选择 release-notes.md" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "移动" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "设计资源" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "移动到这里" }));
    await act(() => vi.advanceTimersByTimeAsync(450));
    expect(
      repo.peek("files").find((f) => f.id === "file-release")?.parent,
    ).toBe("设计资源");
    expect(
      screen.queryByRole("button", { name: "查看 release-notes.md" }),
    ).not.toBeInTheDocument();
  });
  it("keeps the local-upload boundary and disables unavailable nodes", async () => {
    await mount(<FilesPage />, "/cun/files?upload=1");
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText("仅模拟队列，不读取或上传文件内容。"),
    ).toBeInTheDocument();
    fireEvent.keyDown(within(dialog).getByLabelText("存储节点"), {
      key: "Enter",
    });
    expect(
      screen.getByRole("option", { name: "测试节点 · 不可用" }),
    ).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("option", { name: /上海节点/ }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: "加入两个示例文件" }),
    );

    fireEvent.click(
      within(dialog).getByRole("button", { name: "开始模拟上传" }),
    );
    expect(
      repo
        .getTransfers()
        .slice(0, 2)
        .every((t) => t.node === "上海节点"),
    ).toBe(true);
  });
});
