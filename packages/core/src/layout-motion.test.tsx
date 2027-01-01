import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Autocomplete,
  Badge,
  Button,
  Card,
  Checkbox,
  CollapseTransition,
  DateField,
  Dialog,
  DynamicTags,
  Field,
  Form,
  FormRow,
  Inline,
  Input,
  KeyValue,
  NumberField,
  Presence,
  SearchField,
  SearchSelect,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Tabs,
  Tag,
  Textarea,
  TextField,
} from "./index";

describe("Form, ControlSizeContext, and layout primitives", () => {
  it("cascades size, layout, labelWidth, and labelAlign from Form to Field and child controls", () => {
    const { container } = render(
      <Form
        size="small"
        layout="horizontal"
        labelWidth={128}
        labelAlign="right"
        gap="lg"
      >
        <Field label="名称" htmlFor="name" required>
          <Input id="name" />
        </Field>
        <Field label="类型" htmlFor="kind">
          <Select id="kind" aria-label="类型">
            <option value="a">选项 A</option>
          </Select>
        </Field>
        <Textarea aria-label="备注" />
        <DateField aria-label="日期" />
        <DynamicTags ariaLabel="标签集" value={["核心"]} onValueChange={() => {}} />
        <SearchSelect
          ariaLabel="搜索选择"
          options={[{ value: "1", label: "一" }]}
          value={null}
          onValueChange={() => {}}
        />
        <Switch label="启用" />
        <Checkbox label="勾选" />
        <SegmentedControl
          label="视图"
          value="list"
          onValueChange={() => {}}
          options={[
            { value: "list", label: "列表" },
            { value: "grid", label: "网格" },
          ]}
        />
        <SearchField value="" onChange={() => {}} label="过滤" />
        <KeyValue items={[{ label: "状态", value: "就绪" }]} />
        <Button>提交</Button>
      </Form>,
    );

    const form = container.querySelector<HTMLElement>(".ui-form")!;
    expect(form).toHaveAttribute("data-sf-component", "form");
    expect(form).toHaveAttribute("data-size", "small");
    expect(form).toHaveAttribute("data-layout", "horizontal");
    expect(form).toHaveAttribute("data-label-align", "right");
    expect(form).toHaveAttribute("data-gap", "lg");
    expect(form.style.getPropertyValue("--sf-field-label-width")).toBe("128px");

    const fields = container.querySelectorAll<HTMLElement>(".ui-field");
    expect(fields).toHaveLength(2);
    expect(fields[0]).toHaveAttribute("data-sf-component", "field");
    expect(fields[0]).toHaveAttribute("data-size", "small");
    expect(fields[0]).toHaveAttribute("data-control-size", "small");
    expect(fields[0]).toHaveAttribute("data-layout", "horizontal");
    expect(fields[0]).toHaveAttribute("data-label-align", "right");
    expect(fields[0]).toHaveAttribute("data-required", "true");

    expect(screen.getByRole("textbox", { name: "名称" })).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-select-wrap")).toHaveAttribute("data-size", "small");
    expect(screen.getByRole("combobox", { name: "类型" })).toHaveAttribute("data-size", "small");
    expect(screen.getByRole("textbox", { name: "备注" })).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-date-field")).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-dynamic-tags")).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-search-select")).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-switch")).toHaveAttribute("data-size", "small");
    expect(screen.getByRole("switch", { name: "启用" })).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-checkbox-target")).toHaveAttribute("data-size", "small");
    expect(screen.getByRole("checkbox", { name: "勾选" })).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-segmented")).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-search")).toHaveAttribute("data-size", "small");
    expect(container.querySelector(".ui-key-values")).toHaveAttribute("data-size", "small");
    expect(screen.getByRole("button", { name: "提交" })).toHaveAttribute("data-size", "small");
    expect(screen.getByRole("button", { name: "提交" })).toHaveAttribute("data-variant", "secondary");
  });

  it("lets explicit child size override Form and Field context", () => {
    const { container } = render(
      <Form size="small" layout="horizontal" labelWidth="10rem">
        <Field label="显式覆盖" htmlFor="override" size="large" labelWidth={150}>
          <Input id="override" />
        </Field>
        <Button size="large" variant="primary">
          大按钮
        </Button>
        <Button size="icon" aria-label="图标按钮">
          +
        </Button>
        <Select aria-label="大选择" size="large">
          <option value="1">One</option>
        </Select>
      </Form>,
    );

    const form = container.querySelector<HTMLElement>(".ui-form")!;
    expect(form.style.getPropertyValue("--sf-field-label-width")).toBe("10rem");

    const field = container.querySelector<HTMLElement>(".ui-field")!;
    expect(field).toHaveAttribute("data-size", "large");
    expect(field).toHaveAttribute("data-control-size", "large");
    expect(field.style.getPropertyValue("--sf-field-label-width")).toBe("150px");
    expect(screen.getByRole("textbox", { name: "显式覆盖" })).toHaveAttribute("data-size", "large");
    expect(screen.getByRole("button", { name: "大按钮" })).toHaveAttribute("data-size", "large");
    expect(screen.getByRole("button", { name: "大按钮" })).toHaveAttribute("data-variant", "primary");
    expect(screen.getByRole("button", { name: "图标按钮" })).toHaveAttribute("data-size", "icon");
    expect(screen.getByRole("combobox", { name: "大选择" })).toHaveAttribute("data-size", "large");
  });

  it("cascades Field size through ControlSizeContext to nested controls", () => {
    const { container } = render(
      <Field label="紧凑字段" htmlFor="compact-input" size="small">
        <Input id="compact-input" />
      </Field>,
    );
    const field = container.querySelector(".ui-field")!;
    expect(field).toHaveAttribute("data-size", "small");
    expect(field).toHaveAttribute("data-control-size", "small");
    expect(screen.getByRole("textbox", { name: "紧凑字段" })).toHaveAttribute("data-size", "small");
  });

  it("keeps TextField label and input sizes matched and supports NumberField/Autocomplete inheritance", () => {
    const { container } = render(
      <Form size="large">
        <TextField label="标题" />
        <TextField label="副标题" size="small" />
        <NumberField label="数量" value={10} onValueChange={() => {}} />
        <Autocomplete
          label="团队"
          options={[{ value: "core", label: "Core" }]}
          value=""
          onValueChange={() => {}}
        />
      </Form>,
    );

    const fields = container.querySelectorAll<HTMLElement>(".ui-field");
    expect(fields[0]).toHaveAttribute("data-control-size", "large");
    expect(screen.getByRole("textbox", { name: "标题" })).toHaveAttribute("data-size", "large");
    expect(screen.getByRole("textbox", { name: "标题" })).toHaveAttribute("data-sf-component", "text-field");

    expect(fields[1]).toHaveAttribute("data-size", "small");
    expect(fields[1]).toHaveAttribute("data-control-size", "small");
    expect(screen.getByRole("textbox", { name: "副标题" })).toHaveAttribute("data-size", "small");

    expect(fields[2]).toHaveAttribute("data-control-size", "large");
    expect(screen.getByRole("spinbutton", { name: "数量" })).toHaveAttribute("data-size", "large");
    expect(screen.getByRole("spinbutton", { name: "数量" })).toHaveAttribute("data-sf-component", "number-field");

    const autocomplete = container.querySelector<HTMLElement>('[data-sf-component="autocomplete"]')!;
    expect(autocomplete).toHaveAttribute("data-size", "large");
    expect(screen.getByRole("combobox", { name: "团队" })).toHaveAttribute("data-size", "large");
  });

  it("keeps default Field without data-size while still exposing data-control-size", () => {
    const { container } = render(
      <Field label="默认" htmlFor="def">
        <Input id="def" />
      </Field>,
    );
    const field = container.querySelector(".ui-field")!;
    expect(field).not.toHaveAttribute("data-size");
    expect(field).toHaveAttribute("data-control-size", "default");
    expect(field).not.toHaveAttribute("data-layout");
    expect(field).not.toHaveAttribute("data-label-align");
    expect(field).not.toHaveAttribute("data-required");
  });

  it("renders Stack, Inline, and FormRow with semantic classes and data attributes", () => {
    const { container } = render(
      <Stack gap="lg" align="center" justify="between">
        <Inline gap="xs" align="baseline" justify="end" wrap>
          <span>A</span>
          <span>B</span>
        </Inline>
        <FormRow columns={3} gap="sm">
          <span>1</span>
          <span>2</span>
          <span>3</span>
        </FormRow>
        <FormRow columns="auto">
          <span>auto</span>
        </FormRow>
      </Stack>,
    );

    const stack = container.querySelector(".ui-stack")!;
    expect(stack).toHaveAttribute("data-sf-component", "stack");
    expect(stack).toHaveAttribute("data-gap", "lg");
    expect(stack).toHaveAttribute("data-align", "center");
    expect(stack).toHaveAttribute("data-justify", "between");

    const inline = container.querySelector(".ui-inline")!;
    expect(inline).toHaveAttribute("data-sf-component", "inline");
    expect(inline).toHaveAttribute("data-gap", "xs");
    expect(inline).toHaveAttribute("data-align", "baseline");
    expect(inline).toHaveAttribute("data-justify", "end");
    expect(inline).toHaveAttribute("data-wrap", "true");

    const rows = container.querySelectorAll(".ui-form-row");
    expect(rows[0]).toHaveAttribute("data-sf-component", "form-row");
    expect(rows[0]).toHaveAttribute("data-columns", "3");
    expect(rows[0]).toHaveAttribute("data-gap", "sm");
    expect(rows[1]).toHaveAttribute("data-columns", "auto");
    expect(rows[1]).toHaveAttribute("data-gap", "md");
  });
});

describe("Presence and CollapseTransition components", () => {
  it("mounts/unmounts synchronously in jsdom, sets motion attribute, and calls onExitComplete", () => {
    const onExitComplete = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen((v) => !v)}>
            toggle
          </button>
          <Presence open={open} motion="slide-up" onExitComplete={onExitComplete}>
            <span>面板内容</span>
          </Presence>
        </>
      );
    }

    const { container } = render(<Harness />);
    expect(container.querySelector(".ui-presence")).toBeNull();
    expect(onExitComplete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "toggle" }));
    const node = container.querySelector(".ui-presence")!;
    expect(node).toHaveAttribute("data-sf-component", "presence");
    expect(node).toHaveAttribute("data-state", "open");
    expect(node).toHaveAttribute("data-motion", "slide-up");
    expect(node).not.toHaveAttribute("aria-hidden");
    expect(node).not.toHaveAttribute("inert");

    fireEvent.click(screen.getByRole("button", { name: "toggle" }));
    expect(container.querySelector(".ui-presence")).toBeNull();
    expect(onExitComplete).toHaveBeenCalledTimes(1);
  });

  it("retains DOM node with hidden/aria-hidden/inert when keepMounted is true", () => {
    const onExitComplete = vi.fn();
    const { container, rerender } = render(
      <Presence open={true} keepMounted motion="scale" onExitComplete={onExitComplete}>
        <span>常驻内容</span>
      </Presence>,
    );

    const node = container.querySelector(".ui-presence")!;
    expect(node).not.toHaveAttribute("hidden");
    expect(node).toHaveAttribute("data-state", "open");
    expect(node).toHaveAttribute("data-motion", "scale");

    rerender(
      <Presence open={false} keepMounted motion="scale" onExitComplete={onExitComplete}>
        <span>常驻内容</span>
      </Presence>,
    );

    expect(node).toBeInTheDocument();
    expect(node).toHaveAttribute("hidden");
    expect(node).toHaveAttribute("aria-hidden", "true");
    expect(node).toHaveAttribute("inert");
    expect(node).toHaveAttribute("data-state", "closed");
    expect(onExitComplete).toHaveBeenCalledTimes(1);
  });

  it("waits for animationend during exit when CSS duration is non-zero, and skips under reduced motion", () => {
    const origComputed = window.getComputedStyle;
    const origMatchMedia = window.matchMedia;
    const styleSpy = vi
      .spyOn(window, "getComputedStyle")
      .mockImplementation((el) => {
        const base = origComputed.call(window, el);
        if (el instanceof HTMLElement && el.classList.contains("ui-presence")) {
          return {
            ...base,
            animationDuration: "200ms",
            transitionDuration: "0s",
          } as CSSStyleDeclaration;
        }
        return base;
      });

    try {
      const onExitComplete = vi.fn();
      const { container, rerender } = render(
        <Presence open={true} motion="fade" onExitComplete={onExitComplete}>
          <span>动画中</span>
        </Presence>,
      );

      rerender(
        <Presence open={false} motion="fade" onExitComplete={onExitComplete}>
          <span>动画中</span>
        </Presence>,
      );

      const node = container.querySelector<HTMLElement>(".ui-presence")!;
      expect(node).toBeInTheDocument();
      expect(node).toHaveAttribute("data-state", "closed");
      expect(onExitComplete).not.toHaveBeenCalled();

      act(() => {
        fireEvent.animationEnd(node);
      });
      expect(container.querySelector(".ui-presence")).toBeNull();
      expect(onExitComplete).toHaveBeenCalledTimes(1);

      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }));

      const onReducedExit = vi.fn();
      const reduced = render(
        <Presence open={true} motion="fade" onExitComplete={onReducedExit}>
          <span>减弱动画</span>
        </Presence>,
      );
      reduced.rerender(
        <Presence open={false} motion="fade" onExitComplete={onReducedExit}>
          <span>减弱动画</span>
        </Presence>,
      );
      expect(reduced.container.querySelector(".ui-presence")).toBeNull();
      expect(onReducedExit).toHaveBeenCalledTimes(1);
    } finally {
      styleSpy.mockRestore();
      window.matchMedia = origMatchMedia;
    }
  });

  it("manages CollapseTransition open and close lifecycle", () => {
    const { container, rerender } = render(
      <CollapseTransition open={false}>
        <div>折叠内容</div>
      </CollapseTransition>,
    );
    expect(container.querySelector(".ui-collapse-motion")).toBeNull();

    rerender(
      <CollapseTransition open={true}>
        <div>折叠内容</div>
      </CollapseTransition>,
    );
    const node = container.querySelector(".ui-collapse-motion")!;
    expect(node).toHaveAttribute("data-sf-component", "collapse-transition");
    expect(node).toHaveAttribute("data-open", "true");
    expect(node.querySelector(".ui-collapse-motion-inner")).toHaveTextContent("折叠内容");
    expect(node).not.toHaveAttribute("aria-hidden");
    expect(node).not.toHaveAttribute("inert");

    rerender(
      <CollapseTransition open={false}>
        <div>折叠内容</div>
      </CollapseTransition>,
    );
    expect(container.querySelector(".ui-collapse-motion")).toBeNull();
  });
});

describe("data-sf-component attributes across core primitives", () => {
  it("tags core components for inspector discovery", () => {
    const { container } = render(
      <div>
        <Card title="卡片">
          <Badge>徽标</Badge>
          <Tag>标签</Tag>
        </Card>
        <Tabs
          value="a"
          onValueChange={() => {}}
          tabs={[{ value: "a", label: "Tab A" }]}
        >
          <span>内容</span>
        </Tabs>
        <Dialog open onOpenChange={() => {}} title="弹窗">
          <span>弹窗体</span>
        </Dialog>
        <SearchField value="" onChange={() => {}} />
        <KeyValue items={[{ label: "k", value: "v" }]} />
        <Switch label="开关" />
        <Checkbox label="复选" />
        <Select aria-label="选择">
          <option value="1">One</option>
        </Select>
        <Textarea aria-label="多行" />
        <SegmentedControl
          label="分段"
          value="x"
          onValueChange={() => {}}
          options={[{ value: "x", label: "X" }]}
        />
        <DateField aria-label="日历" />
        <DynamicTags value={[]} onValueChange={() => {}} />
        <SearchSelect
          ariaLabel="检索"
          options={[]}
          value={null}
          onValueChange={() => {}}
        />
        <Button>按钮</Button>
        <Input aria-label="输入" />
      </div>,
    );

    const expected = [
      "card",
      "badge",
      "tag",
      "tabs",
      "search-field",
      "key-value",
      "switch",
      "checkbox",
      "select",
      "textarea",
      "segmented-control",
      "date-field",
      "dynamic-tags",
      "search-select",
      "button",
      "input",
    ];
    for (const name of expected) {
      expect(
        container.querySelector(`[data-sf-component="${name}"]`),
      ).not.toBeNull();
    }
    expect(
      document.body.querySelector('[data-sf-component="dialog"]'),
    ).not.toBeNull();
  });
});
