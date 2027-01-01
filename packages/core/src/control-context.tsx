import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "./cn";
import type { ControlSize } from "./types";

export const ControlSizeContext = createContext<ControlSize | undefined>(
  undefined,
);

export function useControlSize(explicitSize?: ControlSize): ControlSize {
  const contextSize = useContext(ControlSizeContext);
  return explicitSize ?? contextSize ?? "default";
}

export type FormLayout = "vertical" | "horizontal";
export type FormLabelAlign = "left" | "right";
export type FormLayoutContextValue = {
  size: ControlSize;
  layout: FormLayout;
  labelWidth?: number | string;
  labelAlign: FormLabelAlign;
};

export const FormLayoutContext = createContext<FormLayoutContextValue>({
  size: "default",
  layout: "vertical",
  labelAlign: "left",
});

export function useFormLayout(): FormLayoutContextValue {
  return useContext(FormLayoutContext);
}

export type FormProps = ComponentProps<"form"> & {
  size?: ControlSize;
  layout?: FormLayout;
  labelWidth?: number | string;
  labelAlign?: FormLabelAlign;
  gap?: "xs" | "sm" | "md" | "lg";
};

export function Form({
  size = "default",
  layout = "vertical",
  labelWidth,
  labelAlign = "left",
  gap = "md",
  className,
  style,
  children,
  ...props
}: FormProps) {
  const contextValue = useMemo<FormLayoutContextValue>(
    () => ({ size, layout, labelWidth, labelAlign }),
    [size, layout, labelWidth, labelAlign],
  );
  const resolvedStyle: CSSProperties | undefined =
    labelWidth !== undefined
      ? ({
          ...style,
          ["--sf-field-label-width" as string]:
            typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth,
        } as CSSProperties)
      : style;
  return (
    <form
      {...props}
      className={cn("ui-form", className)}
      data-sf-component="form"
      data-size={size}
      data-layout={layout}
      data-label-align={labelAlign}
      data-gap={gap}
      style={resolvedStyle}
    >
      <FormLayoutContext.Provider value={contextValue}>
        <ControlSizeContext.Provider value={size}>
          {children}
        </ControlSizeContext.Provider>
      </FormLayoutContext.Provider>
    </form>
  );
}

export type StackProps = ComponentProps<"div"> & {
  gap?: "xxs" | "xs" | "sm" | "md" | "lg" | "xl";
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
};

export function Stack({
  gap = "md",
  align = "stretch",
  justify,
  className,
  ...props
}: StackProps) {
  return (
    <div
      {...props}
      data-sf-component="stack"
      className={cn("ui-stack", className)}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
    />
  );
}

export type InlineProps = ComponentProps<"div"> & {
  gap?: "xxs" | "xs" | "sm" | "md" | "lg" | "xl";
  align?: "start" | "center" | "end" | "baseline" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
};

export function Inline({
  gap = "sm",
  align = "center",
  justify,
  wrap = false,
  className,
  ...props
}: InlineProps) {
  return (
    <div
      {...props}
      data-sf-component="inline"
      className={cn("ui-inline", className)}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? "true" : undefined}
    />
  );
}

export type FormRowProps = ComponentProps<"div"> & {
  columns?: 2 | 3 | 4 | "auto";
  gap?: "sm" | "md" | "lg";
};

export function FormRow({
  columns = 2,
  gap = "md",
  className,
  ...props
}: FormRowProps) {
  return (
    <div
      {...props}
      data-sf-component="form-row"
      className={cn("ui-form-row", className)}
      data-columns={String(columns)}
      data-gap={gap}
    />
  );
}
