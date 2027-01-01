import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useControlSize } from "./control-context";
import { useScrollArea } from "./scroll-area";
import type { ControlSize } from "./types";

type Option = {
  value: string;
  label: ReactNode;
  text: string;
  disabled: boolean;
  group?: string;
};
type OptionElement = {
  value?: string | number;
  children?: ReactNode;
  label?: string;
  disabled?: boolean;
};
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : isValidElement<OptionElement>(child)
          ? textOf(child.props.children)
          : "",
    )
    .join("");
}
function readOptions(
  children: ReactNode,
  group?: string,
  disabled = false,
): Option[] {
  return Children.toArray(children).flatMap((child): Option[] => {
    if (!isValidElement<OptionElement>(child)) return [];
    if (child.type === Fragment)
      return readOptions(child.props.children, group, disabled);
    if (child.type === "optgroup")
      return readOptions(
        child.props.children,
        child.props.label,
        disabled || !!child.props.disabled,
      );
    if (child.type !== "option")
      throw new Error("Select accepts option and optgroup children");
    const text = (child.props.label ?? textOf(child.props.children))
      .replace(/\s+/g, " ")
      .trim();
    return [
      {
        value: String(child.props.value ?? text),
        label: child.props.label ?? child.props.children,
        text,
        disabled: disabled || !!child.props.disabled,
        group,
      },
    ];
  });
}
// Radix reserves the empty string. Encode every option, not a magic user value.
// The submitted hidden input below keeps the original value, including "".
const encode = (value: string) => "option:" + value;
export type SelectProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "defaultValue" | "onChange" | "children" | "type"
> & {
  children: ReactNode;
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  size?: ControlSize;
  ref?: Ref<HTMLButtonElement>;
};

export function Select({
  children,
  value,
  defaultValue,
  onValueChange,
  placeholder = "请选择",
  size,
  className,
  disabled,
  name,
  form,
  ref,
  ...props
}: SelectProps) {
  const resolvedSize = useControlSize(size);
  const options = readOptions(children);
  const initialValue = String(
    defaultValue ?? options.find((o) => !o.disabled)?.value ?? "",
  );
  const [localValue, setLocalValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const {
    rootRef: contentRef,
    viewportRef,
    rail: viewportRail,
  } = useScrollArea("vertical");
  const currentValue = value === undefined ? localValue : String(value);
  const selected = options.find((o) => o.value === currentValue);
  useEffect(() => {
    if (value !== undefined) return;
    const parent = trigger.current?.form;
    const reset = () => {
      setLocalValue(initialValue);
      setOpen(false);
    };
    parent?.addEventListener("reset", reset);
    return () => parent?.removeEventListener("reset", reset);
  }, [value, initialValue]);
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const renderOption = (option: Option) => (
    <SelectPrimitive.Item
      key={option.value}
      value={encode(option.value)}
      disabled={option.disabled}
      textValue={option.text}
      className="ui-select-item"
    >
      <SelectPrimitive.ItemText>
        <span className="ui-select-item-label">{option.label}</span>
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="ui-select-check">
        <Check aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
  const sections: { key: string; label?: string; items: Option[] }[] = [];
  for (const option of options) {
    const last = sections.at(-1);
    if (last && last.label === option.group) last.items.push(option);
    else
      sections.push({
        key: String(sections.length),
        label: option.group,
        items: [option],
      });
  }
  return (
    <div
      className="ui-select-wrap"
      data-sf-component="select"
      data-size={resolvedSize}
    >
      <SelectPrimitive.Root
        value={encode(currentValue)}
        open={!!open && !disabled}
        onOpenChange={setOpen}
        disabled={disabled}
        onValueChange={(next) => {
          const raw = next.slice("option:".length);
          if (value === undefined) setLocalValue(raw);
          onValueChange?.(raw);
        }}
      >
        <SelectPrimitive.Trigger
          {...props}
          form={form}
          disabled={disabled}
          ref={(node) => {
            trigger.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          className={["ui-input ui-select", className]
            .filter(Boolean)
            .join(" ")}
          data-size={resolvedSize}
          data-empty={selected ? undefined : ""}
        >
          {/* Radix Value intentionally discards className; the wrapper handles truncation. */}
          <span className="ui-select-value">
            <SelectPrimitive.Value>
              {selected?.label ?? placeholder}
            </SelectPrimitive.Value>
          </span>
          <SelectPrimitive.Icon className="ui-select-chevron">
            <ChevronDown />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            ref={contentRef}
            className="ui-select-content ui-scroll-area ui-scroll-area-vertical"
            data-ui-scroll-area=""
            data-scroll-axis="vertical"
            data-size={resolvedSize}
            position="popper"
            align="start"
            sideOffset={6}
            collisionPadding={12}
            aria-label={props["aria-label"]}
          >
            <SelectPrimitive.Viewport
              ref={viewportRef}
              className="ui-select-viewport ui-scroll-area-viewport"
              data-ui-scroll-area-viewport=""
              data-scroll-axis="vertical"
            >
              {sections.map((section) =>
                section.label ? (
                  <SelectPrimitive.Group key={section.key}>
                    <SelectPrimitive.Label className="ui-select-label">
                      {section.label}
                    </SelectPrimitive.Label>
                    {section.items.map(renderOption)}
                  </SelectPrimitive.Group>
                ) : (
                  <Fragment key={section.key}>
                    {section.items.map(renderOption)}
                  </Fragment>
                ),
              )}
              {!options.length && (
                <div className="ui-select-empty">暂无可选项</div>
              )}
            </SelectPrimitive.Viewport>
            {viewportRail}
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={currentValue}
          disabled={disabled}
        />
      )}
    </div>
  );
}
