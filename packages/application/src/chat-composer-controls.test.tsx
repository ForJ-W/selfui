import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  ChatComposer,
  ChatComposerAttachmentsMenu,
  ChatComposerMenu,
  ChatComposerModelPicker,
  ChatComposerSpeedPicker,
  ChatMessageQueue,
} from "./index";

afterEach(() => vi.unstubAllGlobals());

it("uses one keyboard-accessible settings trigger for effort and model without sending", async () => {
  const user = userEvent.setup();
  const submit = vi.fn((event) => event.preventDefault());
  function Composer() {
    const [model, setModel] = useState("first");
    const [effort, setEffort] = useState("low");
    return (
      <ChatComposer
        layout="adaptive"
        aria-label="消息"
        value="保留草稿"
        onValueChange={() => {}}
        onSubmit={submit}
        leading={
          <ChatComposerMenu
            label="附件"
            icon={<span aria-hidden="true">+</span>}
            items={[]}
          />
        }
        options={
          <ChatComposerModelPicker
            models={[
              { value: "first", label: "标准" },
              { value: "second", label: "快速" },
            ]}
            efforts={[
              { value: "low", label: "低" },
              { value: "high", label: "高" },
              { value: "off", label: "不可用", disabled: true },
            ]}
            model={model}
            effort={effort}
            onModelChange={setModel}
            onEffortChange={setEffort}
          />
        }
        trailing={<button type="submit">发送</button>}
      />
    );
  }
  render(<Composer />);
  const field = screen.getByRole("textbox", { name: "消息" });
  const form = field.closest("form")!;
  const modelButton = screen.getByRole("button", {
    name: "模型和推理强度，标准，低",
  });
  expect(form.querySelector(".sf-chat-composer-options")).toContainElement(
    modelButton,
  );
  expect(form.querySelector(".sf-chat-composer-start")).toContainElement(
    screen.getByRole("button", { name: "附件" }),
  );
  expect(form.querySelector(".sf-chat-composer-end")).toContainElement(
    screen.getByRole("button", { name: "发送" }),
  );
  const triggerContent = modelButton.querySelector(
    ".sf-chat-composer-model-trigger-content",
  );
  expect(triggerContent?.children).toHaveLength(3);
  expect(
    modelButton.querySelector(".sf-chat-composer-model-trigger-model"),
  ).toHaveTextContent("标准");
  expect(
    modelButton.querySelector(".sf-chat-composer-model-trigger-effort"),
  ).toHaveTextContent("低");
  expect(
    modelButton.querySelector(".sf-chat-composer-model-trigger-chevron"),
  ).not.toBeNull();
  modelButton.focus();
  await user.keyboard("{Enter}");
  const menu = within(screen.getByRole("menu"));
  const viewport = screen
    .getByRole("menu")
    .querySelector(".sf-chat-composer-model-viewport");
  expect(viewport).toHaveAttribute("data-view", "slider");
  expect(
    screen
      .getByRole("menu")
      .querySelectorAll(
        ".sf-chat-composer-model-panel[aria-hidden='true'][inert]",
      ),
  ).toHaveLength(1);
  const effortSlider = menu.getByRole("slider", { name: "推理强度" });
  expect(effortSlider).toHaveValue("0");
  expect(effortSlider).toHaveAttribute("aria-valuetext", "低");
  expect(menu.queryByRole("menuitemradio", { name: "低" })).toBeNull();
  expect(menu.queryByRole("menuitemradio", { name: "不可用" })).toBeNull();
  fireEvent.change(effortSlider, { target: { value: "1" } });
  expect(modelButton).toHaveAccessibleName("模型和推理强度，标准，高");
  expect(screen.getByRole("menu")).toBeVisible();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("menu")).toBeNull();
  expect(modelButton).toHaveFocus();

  await user.keyboard("{Enter}");
  const reopenedMenu = within(screen.getByRole("menu"));
  await user.click(reopenedMenu.getByRole("button", { name: "模型，标准" }));
  expect(reopenedMenu.queryByRole("button", { name: /返回/ })).toBeNull();
  expect(
    reopenedMenu.getByRole("menuitemradio", { name: "标准" }),
  ).toHaveAttribute("aria-checked", "true");
  await user.click(reopenedMenu.getByRole("menuitemradio", { name: "快速" }));
  expect(modelButton).toHaveAccessibleName("模型和推理强度，快速，高");
  expect(field).toHaveValue("保留草稿");
  expect(submit).not.toHaveBeenCalled();
});

it("remeasures the model panel after switching away from the effort view", async () => {
  const user = userEvent.setup();
  render(
    <ChatComposerModelPicker
      models={[
        { value: "standard", label: "标准" },
        { value: "advanced", label: "高级" },
      ]}
      efforts={[
        { value: "low", label: "低" },
        { value: "high", label: "高" },
      ]}
      model="standard"
      effort="low"
      onModelChange={() => {}}
      onEffortChange={() => {}}
    />,
  );
  await user.click(
    screen.getByRole("button", { name: "模型和推理强度，标准，低" }),
  );
  const menu = within(screen.getByRole("menu"));
  const viewport = screen
    .getByRole("menu")
    .querySelector<HTMLElement>(".sf-chat-composer-model-viewport")!;
  const panel = screen
    .getByRole("menu")
    .querySelectorAll<HTMLElement>(".sf-chat-composer-model-panel-body")[1];
  expect(viewport).not.toHaveAttribute("data-ready");
  vi.spyOn(panel, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    width: 244,
    height: 332,
    top: 0,
    right: 244,
    bottom: 332,
    left: 0,
    toJSON: () => ({}),
  });
  await user.click(menu.getByRole("button", { name: "模型，标准" }));
  await waitFor(() => expect(viewport).toHaveAttribute("data-ready"));
  expect(viewport).toHaveStyle({ height: "332px" });
});

it("uses each model's reasoning levels and selects its default effort", async () => {
  const user = userEvent.setup();
  function Composer() {
    const [model, setModel] = useState("reasoner");
    const [effort, setEffort] = useState("");
    return (
      <ChatComposerModelPicker
        models={[
          {
            value: "reasoner",
            label: "推理模型",
            efforts: [
              { value: "low", label: "低" },
              { value: "high", label: "高" },
            ],
            defaultEffort: "high",
          },
          { value: "fast", label: "快速模型", efforts: [] },
        ]}
        model={model}
        effort={effort}
        onModelChange={setModel}
        onEffortChange={setEffort}
      />
    );
  }
  render(<Composer />);
  const trigger = screen.getByRole("button", {
    name: "模型和推理强度，推理模型，高",
  });
  await user.click(trigger);
  const menu = within(screen.getByRole("menu"));
  const slider = menu.getByRole("slider", { name: "推理强度" });
  expect(slider).toHaveValue("1");
  expect(slider).toHaveAttribute("aria-valuetext", "高");
  await user.click(menu.getByRole("button", { name: "模型，推理模型" }));
  await user.click(menu.getByRole("menuitemradio", { name: "快速模型" }));
  expect(
    screen.getByRole("button", {
      name: "模型和推理强度，快速模型，默认",
    }),
  ).toBeVisible();
  const sliderAfter = within(screen.getByRole("menu")).getByRole("slider", {
    name: "推理强度",
  });
  expect(sliderAfter).toBeDisabled();
});

it("falls back when a model's preferred effort is unavailable", () => {
  render(
    <ChatComposerModelPicker
      models={[
        {
          value: "reasoner",
          label: "推理模型",
          efforts: [
            { value: "low", label: "低" },
            { value: "medium", label: "中", disabled: true },
            { value: "high", label: "高" },
          ],
          defaultEffort: "medium",
        },
      ]}
      model="reasoner"
      effort=""
      onModelChange={() => {}}
      onEffortChange={() => {}}
    />,
  );
  expect(
    screen.getByRole("button", {
      name: "模型和推理强度，推理模型，低",
    }),
  ).toBeVisible();
});

it("keeps a populated effort slider inactive without a host change handler", async () => {
  const user = userEvent.setup();
  render(
    <ChatComposerModelPicker
      models={[{ value: "reasoner", label: "推理模型" }]}
      efforts={[
        { value: "low", label: "低" },
        { value: "high", label: "高" },
      ]}
      model="reasoner"
      effort="low"
      onModelChange={() => {}}
    />,
  );
  await user.click(
    screen.getByRole("button", {
      name: "模型和推理强度，推理模型，低",
    }),
  );
  expect(
    within(screen.getByRole("menu")).getByRole("slider", {
      name: "推理强度",
    }),
  ).toBeDisabled();
});

it("accepts file drops over controls and keeps the same focused editor when attachments expand it", () => {
  const file = new File(["demo"], "notes.txt", { type: "text/plain" });
  const onFiles = vi.fn();
  function Composer() {
    const [files, setFiles] = useState<readonly File[]>([]);
    return (
      <ChatComposer
        layout="adaptive"
        aria-label="消息"
        value="保留草稿"
        onValueChange={() => {}}
        onSubmit={(event) => event.preventDefault()}
        onFilesDrop={(items) => {
          onFiles(items);
          setFiles(items);
        }}
        leading={<button type="button">附件</button>}
        attachments={files.length ? <span>{files[0].name}</span> : undefined}
      />
    );
  }
  render(<Composer />);
  const editor = screen.getByRole<HTMLTextAreaElement>("textbox");
  const form = editor.closest("form")!;
  const tool = screen.getByRole("button", { name: "附件" });
  const transfer = { dataTransfer: { types: ["Files"], files: [file] } };
  editor.focus();
  editor.setSelectionRange(1, 2);
  expect(form).toHaveAttribute("data-layout", "compact");
  fireEvent.dragEnter(form, {
    dataTransfer: { types: ["text/plain"], files: [] },
  });
  expect(form).not.toHaveAttribute("data-drag-active");
  fireEvent.dragEnter(form, transfer);
  fireEvent.dragEnter(tool, transfer);
  fireEvent.dragLeave(form, transfer);
  expect(form).toHaveAttribute("data-drag-active");
  expect(fireEvent.drop(tool, transfer)).toBe(false);
  expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  expect(form).not.toHaveAttribute("data-drag-active");
  expect(form).toHaveAttribute("data-layout", "expanded");
  expect(
    screen.getByText("notes.txt").closest(".sf-chat-composer-attachments"),
  ).not.toBeNull();
  expect(screen.getByRole("textbox")).toBe(editor);
  expect(editor).toHaveFocus();
  expect(editor).toHaveValue("保留草稿");
  expect(editor.selectionStart).toBe(1);
  expect(editor.selectionEnd).toBe(2);
});

it("keeps the panel editor mounted and grows its field without switching to an inline layout", () => {
  function Composer({ draft }: { draft: string }) {
    return (
      <ChatComposer
        layout="panel"
        aria-label="面板消息"
        value={draft}
        attachments={draft.includes("\n") ? <span>草稿附件</span> : undefined}
        onValueChange={() => {}}
        onSubmit={(event) => event.preventDefault()}
        leading={<button type="button">附件</button>}
        trailing={<button type="submit">发送</button>}
      />
    );
  }
  const { rerender } = render(<Composer draft="" />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", {
    name: "面板消息",
  });
  const form = field.closest("form");
  expect(form).toHaveAttribute("data-layout", "panel");
  let contentHeight = 125;
  Object.defineProperty(field, "scrollHeight", { get: () => contentHeight });
  field.focus();
  rerender(<Composer draft={"第一行\n第二行"} />);
  expect(screen.getByRole("textbox", { name: "面板消息" })).toBe(field);
  expect(field).toHaveFocus();
  expect(field).toHaveStyle({ height: "125px" });
  expect(form).toHaveAttribute("data-layout", "panel");
  expect(screen.getByText("草稿附件")).toBeVisible();
  contentHeight = 300;
  rerender(<Composer draft="更长的草稿" />);
  expect(field).toHaveStyle({ height: "180px" });
  expect(form).toHaveAttribute("data-layout", "panel");
});

it("docks a queue outside the editor form and routes direct actions to the correct item", async () => {
  const user = userEvent.setup();
  const steer = vi.fn();
  const remove = vi.fn();
  const edit = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  render(
    <ChatComposer
      layout="panel"
      aria-label="独立草稿"
      value="不触发这个草稿"
      onValueChange={() => {}}
      onSubmit={submit}
      queue={
        <ChatMessageQueue
          layout="dock"
          items={[
            {
              id: "pending",
              text: "等待处理",
              attachmentCount: 1,
              previewAttachment: { id: "file", name: "notes.txt" },
            },
            { id: "locked", text: "正在发送", status: "sending" },
          ]}
          onEdit={edit}
          onRemove={remove}
          onSteer={steer}
        />
      }
    />,
  );
  const field = screen.getByRole("textbox", { name: "独立草稿" });
  const form = field.closest("form");
  const queue = screen.getByRole("region", { name: "排队消息" });
  expect(form).not.toContainElement(queue);
  expect(queue).toHaveAttribute("data-layout", "dock");
  const preview = within(queue).getByRole("button", {
    name: /等待处理.*1 个附件/,
  });
  expect(preview.querySelector(".sf-chat-queue-thumbnail")).toBeInTheDocument();
  expect(
    within(queue).getByRole("button", { name: "删除第 2 条排队消息" }),
  ).toBeDisabled();
  await user.click(within(queue).getByRole("button", { name: "引导" }));
  expect(steer).toHaveBeenCalledExactlyOnceWith("pending");
  await user.click(
    within(queue).getByRole("button", { name: "删除第 1 条排队消息" }),
  );
  expect(remove).toHaveBeenCalledExactlyOnceWith("pending");
  await user.click(
    within(queue).getByRole("button", { name: "第 1 条排队消息的操作" }),
  );
  await user.click(screen.getByRole("menuitem", { name: "编辑排队消息" }));
  expect(screen.getByRole("textbox", { name: "编辑排队消息" })).toHaveValue(
    "等待处理",
  );
  expect(field).toHaveValue("不触发这个草稿");
  expect(submit).not.toHaveBeenCalled();
});

it("shows context usage only for valid host statistics and clamps the ring at full", () => {
  const props = {
    models: [{ value: "standard", label: "标准" }],
    efforts: [],
    model: "standard",
    effort: "",
    onModelChange: () => {},
    onEffortChange: () => {},
  };
  const { rerender } = render(<ChatComposerModelPicker {...props} />);
  expect(screen.queryByRole("img", { name: /上下文用量/ })).toBeNull();
  rerender(
    <ChatComposerModelPicker
      {...props}
      contextUsage={{ used: 30, limit: 100 }}
    />,
  );
  expect(screen.getByRole("img", { name: "上下文用量：30%" })).toBeVisible();
  rerender(
    <ChatComposerModelPicker
      {...props}
      contextUsage={{ used: 120, limit: 100 }}
    />,
  );
  expect(screen.getByRole("img", { name: "上下文用量：100%" })).toBeVisible();
  rerender(
    <ChatComposerModelPicker
      {...props}
      contextUsage={{ used: 30, limit: 0 }}
    />,
  );
  expect(screen.queryByRole("img", { name: /上下文用量/ })).toBeNull();
});

it("puts fast mode at the top-left, uses a reasoning slider, and keeps the standalone picker public", async () => {
  const user = userEvent.setup();
  const preset = vi.fn();
  const standaloneSpeed = vi.fn();
  const modelSpeed = vi.fn();
  const modelEffort = vi.fn();
  const speeds = [
    { value: "standard", label: "Standard", description: "平衡质量与等待" },
    { value: "fast", label: "Fast", description: "更快响应" },
    {
      value: "ultrafast",
      label: "Ultrafast",
      description: "最低等待",
    },
  ] as const;
  render(
    <>
      <ChatComposerSpeedPicker
        speeds={speeds}
        value="fast"
        onValueChange={standaloneSpeed}
      />
      <ChatComposerModelPicker
        models={[{ value: "selfui", label: "SelfUI" }]}
        efforts={[
          { value: "low", label: "Low" },
          { value: "medium", label: "Medium" },
          { value: "high", label: "High" },
        ]}
        model="selfui"
        effort="high"
        speeds={speeds}
        speed="fast"
        onSpeedChange={modelSpeed}
        presets={[
          {
            id: "quick",
            label: "SelfUI · High",
            description: "Fast",
            onSelect: preset,
          },
        ]}
        onModelChange={() => {}}
        onEffortChange={modelEffort}
      />
    </>,
  );
  const modelButton = screen.getByRole("button", {
    name: "模型和推理强度，SelfUI，High，快速模式，Fast",
  });
  expect(within(modelButton).getByText("High")).toBeVisible();
  await user.click(modelButton);
  const menu = within(screen.getByRole("menu"));
  const viewport = screen
    .getByRole("menu")
    .querySelector(".sf-chat-composer-model-viewport");
  expect(viewport).toHaveAttribute("data-view", "slider");
  const speedToggle = menu.getByRole("menuitemcheckbox", {
    name: "快速模式，Fast",
  });
  expect(speedToggle).toBeVisible();
  expect(screen.queryByRole("tooltip")).toBeNull();
  vi.spyOn(speedToggle, "getBoundingClientRect").mockReturnValue({
    x: 20,
    y: 200,
    width: 32,
    height: 32,
    top: 200,
    right: 52,
    bottom: 232,
    left: 20,
    toJSON: () => ({}),
  });
  fireEvent.pointerEnter(speedToggle);
  const speedTooltip = screen.getByRole("tooltip");
  expect(speedTooltip).toHaveTextContent("Fast更快响应");
  expect(speedTooltip.parentElement).toBe(document.body);
  expect(speedTooltip).toHaveAttribute("data-placement", "top");
  expect(speedTooltip).toHaveAttribute("data-ready");
  expect(speedToggle).toHaveAttribute("aria-describedby", speedTooltip.id);
  fireEvent.pointerLeave(speedToggle);
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(speedToggle).not.toHaveAttribute("aria-describedby");
  vi.mocked(speedToggle.getBoundingClientRect).mockReturnValue({
    x: 20,
    y: 20,
    width: 32,
    height: 32,
    top: 20,
    right: 52,
    bottom: 52,
    left: 20,
    toJSON: () => ({}),
  });
  fireEvent.focus(speedToggle);
  expect(screen.getByRole("tooltip")).toHaveAttribute(
    "data-placement",
    "bottom",
  );
  fireEvent.blur(speedToggle);
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(menu.queryByRole("menuitemradio", { name: "SelfUI" })).toBeNull();
  expect(
    menu.getByText("最近使用").closest(".sf-chat-composer-model-panel"),
  ).toHaveAttribute("aria-hidden", "true");
  expect(
    menu.getByText("最近使用").closest(".sf-chat-composer-model-panel"),
  ).toHaveAttribute("inert");
  const effortSlider = menu.getByRole("slider", { name: "推理强度" });
  expect(effortSlider).toHaveValue("2");
  expect(effortSlider).toHaveAttribute("aria-valuetext", "High");
  const modelViewToggle = menu.getByRole("button", { name: "模型，SelfUI" });
  expect(modelViewToggle.firstElementChild).toHaveClass(
    "sf-chat-composer-model-effort",
  );
  expect(modelViewToggle.firstElementChild).toHaveTextContent("High");
  expect(modelViewToggle.firstElementChild?.nextElementSibling).toHaveClass(
    "sf-chat-composer-model-identity",
  );
  expect(
    modelViewToggle.firstElementChild?.nextElementSibling,
  ).toHaveTextContent("SelfUI");
  const sliderWrap = effortSlider.closest<HTMLElement>(
    ".sf-chat-composer-model-slider-wrap",
  );
  expect(sliderWrap).toHaveStyle("--sf-chat-composer-effort-progress: 100%");
  expect(
    sliderWrap?.querySelector(".sf-chat-composer-model-slider-thumb"),
  ).not.toBeNull();
  expect(menu.queryByText("High · Fast")).toBeNull();
  expect(menu.queryByRole("menuitemradio", { name: "Fast" })).toBeNull();
  expect(menu.queryByRole("menuitemradio", { name: "High" })).toBeNull();

  await user.click(speedToggle);
  expect(modelSpeed).toHaveBeenCalledWith("standard");
  expect(screen.getByRole("menu")).toBeVisible();

  fireEvent.pointerDown(effortSlider, {
    buttons: 1,
    clientX: 10,
    clientY: 10,
  });
  // A click must retain the transition; only an actual drag disables it.
  expect(sliderWrap).not.toHaveAttribute("data-dragging");
  fireEvent.pointerMove(effortSlider, {
    buttons: 1,
    clientX: 14,
    clientY: 10,
  });
  expect(sliderWrap).toHaveAttribute("data-dragging", "true");
  fireEvent.change(effortSlider, { target: { value: "0" } });
  expect(modelEffort).toHaveBeenCalledWith("low");
  expect(sliderWrap).toHaveStyle("--sf-chat-composer-effort-progress: 0%");
  fireEvent.pointerUp(effortSlider);
  expect(sliderWrap).not.toHaveAttribute("data-dragging");
  expect(screen.getByRole("menu")).toBeVisible();

  await user.click(modelViewToggle);
  expect(viewport).toHaveAttribute("data-view", "model");
  expect(menu.getByText("最近使用")).toBeVisible();
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(menu.getByRole("menuitemradio", { name: "SelfUI" })).toBeVisible();
  expect(menu.queryByRole("slider", { name: "推理强度" })).toBeNull();
  await user.click(menu.getByRole("menuitem", { name: /SelfUI.*High.*Fast/ }));
  expect(preset).toHaveBeenCalledOnce();
  expect(screen.queryByRole("menu")).toBeNull();

  const speedButton = screen.getByRole("button", { name: "响应速度，Fast" });
  expect(
    speedButton.querySelector("[data-selfui-chat-speed-icon]"),
  ).not.toBeNull();
  await user.click(speedButton);
  await user.click(
    screen.getByRole("menuitemradio", { name: /Ultrafast\s+最低等待/ }),
  );
  expect(standaloneSpeed).toHaveBeenCalledWith("ultrafast");
});
it("offers separate photo and file actions and keeps optional host sources opt-in", async () => {
  const user = userEvent.setup();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const photos = vi.fn();
  const files = vi.fn();
  const photo = vi.fn();
  const folder = vi.fn();
  const screenshot = vi.fn();
  const appshot = vi.fn();
  const remote = vi.fn();
  render(
    <ChatComposerAttachmentsMenu
      onChoosePhotos={photos}
      onChooseFiles={files}
      onTakePhoto={photo}
      onChooseFolder={folder}
      onTakeScreenshot={screenshot}
      onCaptureAppshot={appshot}
      onChooseRemoteFiles={remote}
    />,
  );
  await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
  const menu = within(screen.getByRole("menu"));
  expect(menu.getByRole("menuitem", { name: "照片" })).toBeVisible();
  expect(menu.getByRole("menuitem", { name: "文件" })).toBeVisible();
  expect(menu.queryByRole("menuitem", { name: "拍照" })).toBeNull();
  expect(menu.getByRole("menuitem", { name: "添加文件夹" })).toBeVisible();
  expect(menu.getByRole("menuitem", { name: "截取屏幕" })).toBeVisible();
  expect(menu.getByRole("menuitem", { name: "截取应用窗口" })).toBeVisible();
  expect(
    menu.getByRole("menuitem", { name: "从远程连接添加文件" }),
  ).toBeVisible();
  await user.click(menu.getByRole("menuitem", { name: "照片" }));
  expect(photos).toHaveBeenCalledOnce();
  expect(files).not.toHaveBeenCalled();
  expect(photo).not.toHaveBeenCalled();

  await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
  await user.click(
    within(screen.getByRole("menu")).getByRole("menuitem", { name: "文件" }),
  );
  expect(files).toHaveBeenCalledOnce();

  await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
  const reopened = within(screen.getByRole("menu"));
  await user.click(
    reopened.getByRole("menuitem", { name: "从远程连接添加文件" }),
  );
  expect(remote).toHaveBeenCalledOnce();
  expect(folder).not.toHaveBeenCalled();
  expect(screenshot).not.toHaveBeenCalled();
  expect(appshot).not.toHaveBeenCalled();
});

it("puts a host-provided camera action first only on mobile layouts", async () => {
  const user = userEvent.setup();
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const photos = vi.fn();
  const files = vi.fn();
  const camera = vi.fn();
  render(
    <ChatComposerAttachmentsMenu
      onChoosePhotos={photos}
      onChooseFiles={files}
      onTakePhoto={camera}
    />,
  );
  await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
  const menu = within(screen.getByRole("menu"));
  expect(menu.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(
    ["拍照", "照片", "文件"],
  );
  await user.click(menu.getByRole("menuitem", { name: "拍照" }));
  expect(camera).toHaveBeenCalledOnce();
  expect(photos).not.toHaveBeenCalled();
  expect(files).not.toHaveBeenCalled();
});
it("routes Ctrl/Cmd+Enter to background submit while keeping normal Enter on the form", async () => {
  const user = userEvent.setup();
  const submit = vi.fn((event: FormEvent<HTMLFormElement>) =>
    event.preventDefault(),
  );
  const background = vi.fn();
  render(
    <ChatComposer
      aria-label="后台发送测试"
      value="保留内容"
      onValueChange={() => {}}
      onSubmit={submit}
      onBackgroundSubmit={background}
      submitDisabled={false}
    />,
  );
  const field = screen.getByRole("textbox", { name: "后台发送测试" });
  await user.click(field);
  await user.keyboard("{Control>}{Enter}{/Control}");
  expect(background).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");
  expect(submit).toHaveBeenCalledOnce();
});
