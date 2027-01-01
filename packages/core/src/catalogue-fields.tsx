import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Check, Moon, Sun } from "lucide-react";
import { cn } from "./cn";
import { useControlSize } from "./control-context";
import { Button, Field, Input, Tag, type InputProps } from "./index";
import { usePresence } from "./presence";
import type { ControlSize } from "./types";

export type TextFieldProps = InputProps & {
  label: string;
  description?: string;
  error?: string;
};

export function TextField({
  label,
  description,
  error,
  id,
  size,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...input
}: TextFieldProps) {
  const resolvedSize = useControlSize(size);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionIds = [
    describedBy,
    error ? `${inputId}-error` : description ? `${inputId}-hint` : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Field
      label={label}
      htmlFor={inputId}
      hint={description}
      error={error}
      size={resolvedSize}
    >
      <Input
        data-sf-component="text-field"
        {...input}
        id={inputId}
        size={resolvedSize}
        aria-describedby={descriptionIds || undefined}
        aria-invalid={error ? true : invalid}
      />
    </Field>
  );
}

export type NumberFieldProps = Omit<
  InputProps,
  "type" | "value" | "defaultValue" | "onChange"
> & {
  label?: string;
  value: number | null;
  onValueChange: (value: number | null) => void;
};

export function NumberField({
  label,
  value,
  onValueChange,
  onBlur,
  size,
  ...input
}: NumberFieldProps) {
  const resolvedSize = useControlSize(size);
  // Keep an incomplete or out-of-range edit visible until blur. Only share
  // committed values with the host; it must validate again at submission.
  const [draft, setDraft] = useState<string | null>(null);
  const props: InputProps = {
    ...input,
    size: resolvedSize,
    type: "number",
    step: input.step ?? "any",
    value: draft ?? value ?? "",
    onBlur: (event) => {
      setDraft(null);
      onBlur?.(event);
    },
    onChange: ({ currentTarget }) => {
      setDraft(currentTarget.value);
      const { badInput, rangeUnderflow, rangeOverflow, stepMismatch } =
        currentTarget.validity;
      if (badInput || rangeUnderflow || rangeOverflow || stepMismatch) return;
      if (!currentTarget.value) onValueChange(null);
      else if (Number.isFinite(currentTarget.valueAsNumber))
        onValueChange(currentTarget.valueAsNumber);
    },
  };
  return label ? (
    <TextField
      {...props}
      data-sf-component="number-field"
      label={label}
    />
  ) : (
    <Input
      {...props}
      data-sf-component="number-field"
      aria-label={
        props["aria-label"] ?? (props["aria-labelledby"] ? undefined : "数值")
      }
    />
  );
}

export type AutocompleteOption = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
};
export type AutocompleteProps = Omit<
  InputProps,
  "value" | "defaultValue" | "onChange" | "type"
> & {
  label?: string;
  options: readonly AutocompleteOption[];
  value: string;
  onValueChange: (value: string) => void;
  onOptionSelected?: (option: AutocompleteOption) => void;
};

export function Autocomplete({
  label,
  value,
  options,
  onValueChange,
  onOptionSelected,
  disabled,
  size,
  onFocus,
  onBlur,
  onKeyDown,
  ...input
}: AutocompleteProps) {
  const resolvedSize = useControlSize(size);
  const listId = useId();
  const activeOption = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<string>();
  const query = value.trim().toLocaleLowerCase();
  const filtered = options.filter((option) =>
    [option.value, option.label].some((item) =>
      item.toLocaleLowerCase().includes(query),
    ),
  );
  const enabled = filtered.filter((option) => !option.disabled);
  const showing = !disabled && open && filtered.length > 0;
  const presence = usePresence(showing);
  const activeIndex = showing
    ? filtered.findIndex(
        (option) => !option.disabled && option.value === highlighted,
      )
    : -1;
  const reset = () => {
    setOpen(false);
    setHighlighted(undefined);
  };
  const choose = (option: AutocompleteOption) => {
    if (option.disabled || disabled) return;
    reset();
    onValueChange(option.value);
    onOptionSelected?.(option);
  };
  const field: InputProps = {
    ...input,
    size: resolvedSize,
    disabled,
    type: "text",
    value,
    role: "combobox",
    autoComplete: "off",
    "aria-autocomplete": "list",
    "aria-expanded": showing,
    "aria-controls": showing ? listId : undefined,
    "aria-activedescendant":
      activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined,
    onFocus: (event) => {
      onFocus?.(event);
      if (!event.defaultPrevented) setOpen(true);
    },
    onBlur: (event) => {
      reset();
      onBlur?.(event);
    },
    onChange: (event) => {
      setHighlighted(undefined);
      setOpen(true);
      onValueChange(event.currentTarget.value);
    },
    onKeyDown: (event) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing || disabled)
        return;
      if (event.key === "Escape" && showing) {
        event.preventDefault();
        event.stopPropagation();
        reset();
      } else if (event.key === "Enter" && activeIndex >= 0) {
        event.preventDefault();
        choose(filtered[activeIndex]!);
      } else if (
        enabled.length &&
        (event.key === "ArrowDown" || event.key === "ArrowUp")
      ) {
        event.preventDefault();
        setOpen(true);
        const direction = event.key === "ArrowDown" ? 1 : -1;
        const current = showing
          ? enabled.findIndex((option) => option.value === highlighted)
          : -1;
        const next =
          current === -1
            ? direction > 0
              ? 0
              : enabled.length - 1
            : (current + direction + enabled.length) % enabled.length;
        setHighlighted(enabled[next]?.value);
      }
    },
  };
  return (
    <div
      className="ui-catalogue-anchor"
      data-sf-component="autocomplete"
      data-size={resolvedSize}
    >
      {label ? (
        <TextField {...field} label={label} />
      ) : (
        <Input
          {...field}
          aria-label={
            field["aria-label"] ??
            (field["aria-labelledby"] ? undefined : "搜索选项")
          }
        />
      )}
      {presence.mounted && (
        <ul
          ref={presence.ref}
          className="ui-catalogue-options"
          id={listId}
          role="listbox"
          aria-label={label ?? "搜索选项"}
          data-state={presence.state}
          onAnimationEnd={presence.onAnimationEnd}
        >
          {filtered.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              aria-disabled={option.disabled || undefined}
              ref={
                index === activeIndex
                  ? (node) => {
                      if (node && activeOption.current !== node)
                        node.scrollIntoView?.({ block: "nearest" });
                      activeOption.current = node;
                    }
                  : undefined
              }
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              {option.label}
              {option.description && <small>{option.description}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export type RadioOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  description?: ReactNode;
};
export type RadioGroupProps = {
  label: string;
  options: readonly RadioOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  orientation?: "vertical" | "horizontal";
  description?: string;
  error?: string;
  className?: string;
};

function ChoiceGroup({
  label,
  options,
  value,
  onValueChange,
  name,
  disabled,
  required,
  orientation = "vertical",
  description,
  error,
  className,
}: RadioGroupProps) {
  const id = useId();
  return (
    <fieldset
      className={cn("ui-catalogue-choices", className)}
      disabled={disabled}
      data-orientation={orientation}
      aria-invalid={error ? true : undefined}
      aria-describedby={error || description ? `${id}-hint` : undefined}
    >
      <legend>{label}</legend>
      {(error || description) && (
        <p
          id={`${id}-hint`}
          className={error ? "ui-field-error" : "ui-field-hint"}
          role={error ? "alert" : undefined}
        >
          {error || description}
        </p>
      )}
      <div>
        {options.map((option) => (
          <label className="ui-catalogue-choice" key={option.value}>
            <input
              type="radio"
              name={name ?? id}
              value={option.value}
              checked={value === option.value}
              disabled={option.disabled}
              required={required}
              onChange={() => onValueChange(option.value)}
            />
            <span>
              {option.label}
              {option.description && <small>{option.description}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function RadioGroup(props: RadioGroupProps) {
  return <ChoiceGroup {...props} />;
}

export type ColorSwatchOption = Omit<RadioOption, "label"> & {
  label: string;
  color: string;
};
export type ColorSwatchGroupProps = Omit<
  RadioGroupProps,
  "label" | "options"
> & {
  label?: string;
  options: readonly ColorSwatchOption[];
};
export function ColorSwatchGroup({
  label = "颜色",
  options,
  orientation = "horizontal",
  ...props
}: ColorSwatchGroupProps) {
  return (
    <ChoiceGroup
      {...props}
      orientation={orientation}
      label={label}
      options={options.map(({ color, label: name, ...option }) => ({
        ...option,
        label: (
          <>
            <span
              aria-hidden="true"
              className="ui-catalogue-swatch"
              style={{ backgroundColor: color }}
            >
              {option.value === props.value && <Check size={13} />}
            </span>
            {name}
          </>
        ),
      }))}
    />
  );
}

export type SliderProps = Omit<
  InputProps,
  "type" | "value" | "defaultValue" | "onChange" | "size" | "webkitdirectory"
> & {
  label?: string;
  value: number;
  onValueChange: (value: number) => void;
};
export function Slider({
  label,
  value,
  onValueChange,
  className,
  id,
  min = 0,
  max = 100,
  step = 1,
  ...input
}: SliderProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <div className={cn("ui-catalogue-slider", className)}>
      {label && <label htmlFor={inputId}>{label}</label>}
      <input
        {...input}
        aria-label={
          input["aria-label"] ??
          (label || input["aria-labelledby"] ? undefined : "数值")
        }
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={({ currentTarget }) => {
          if (Number.isFinite(currentTarget.valueAsNumber))
            onValueChange(currentTarget.valueAsNumber);
        }}
      />
    </div>
  );
}

export type TagInputProps = {
  label: string;
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  max?: number;
  disabled?: boolean;
  placeholder?: string;
  size?: ControlSize;
  hideLabel?: boolean;
  inline?: boolean;
  className?: string;
};
export function TagInput({
  label,
  value,
  onValueChange,
  max,
  disabled,
  placeholder,
  size = "default",
  hideLabel = false,
  inline = false,
  className,
}: TagInputProps) {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const full = max !== undefined && value.length >= max;
  const add = () => {
    if (disabled || full) return;
    const next = draft.trim();
    if (!next) return;
    if (!value.includes(next)) onValueChange([...value, next]);
    setDraft("");
  };
  const tagList = value.length > 0 && (
    <ul className="ui-catalogue-tag-list" aria-label={label}>
      {value.map((tag, index) => (
        <li key={`${index}:${tag}`}>
          <Tag
            size={size === "small" ? "small" : "default"}
            disabled={disabled}
            removeLabel={`移除 ${tag}`}
            onRemove={() =>
              onValueChange(value.filter((_, item) => index !== item))
            }
          >
            {tag}
          </Tag>
        </li>
      ))}
    </ul>
  );
  const handleDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (
      event.key === "Enter" &&
      !event.nativeEvent.isComposing &&
      draft.trim()
    ) {
      event.preventDefault();
      add();
    }
  };
  if (inline) {
    return (
      <div
        className={cn("ui-catalogue-tag-input", className)}
        data-inline="true"
      >
        {!hideLabel && <label htmlFor={inputId}>{label}</label>}
        <div className="ui-catalogue-tag-inline-row">
          {tagList}
          {!full && !disabled && (
            <div className="ui-catalogue-tag-inline-editor">
              <Input
                id={inputId}
                size={size}
                aria-label={label}
                value={draft}
                placeholder={placeholder}
                onChange={(event) => setDraft(event.currentTarget.value)}
                onKeyDown={handleDraftKeyDown}
              />
              <Button
                size={size}
                variant="secondary"
                disabled={!draft.trim()}
                onClick={add}
              >
                添加
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className={cn("ui-catalogue-tag-input", className)}>
      <div className="ui-catalogue-tag-editor">
        {hideLabel ? (
          <Input
            id={inputId}
            size={size}
            aria-label={label}
            value={draft}
            disabled={disabled || full}
            placeholder={placeholder}
            onChange={(event) => setDraft(event.currentTarget.value)}
            onKeyDown={handleDraftKeyDown}
          />
        ) : (
          <TextField
            label={label}
            size={size}
            value={draft}
            disabled={disabled || full}
            placeholder={placeholder}
            onChange={(event) => setDraft(event.currentTarget.value)}
            onKeyDown={handleDraftKeyDown}
          />
        )}
        <Button
          size={size}
          disabled={disabled || full || !draft.trim()}
          onClick={add}
        >
          添加
        </Button>
      </div>
      {tagList}
    </div>
  );
}

export type ThemeModeButtonProps = Omit<
  ComponentProps<typeof Button>,
  "onClick" | "children" | "aria-pressed"
> & {
  dark: boolean;
  onToggle: () => void;
};
export function ThemeModeButton({
  dark,
  onToggle,
  size = "icon",
  ...button
}: ThemeModeButtonProps) {
  const Glyph = dark ? Sun : Moon;
  return (
    <Button
      {...button}
      size={size}
      aria-label={button["aria-label"] ?? "深色模式"}
      aria-pressed={dark}
      onClick={onToggle}
    >
      <Glyph aria-hidden="true" />
    </Button>
  );
}
