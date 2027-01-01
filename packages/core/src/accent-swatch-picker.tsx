import { cn } from "./cn";

export type AccentSwatchOption = {
  value: string;
  label: string;
  color: string;
};

export type AccentSwatchPickerProps = {
  options: readonly AccentSwatchOption[];
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  size?: "small" | "default" | "large";
  className?: string;
};

export function AccentSwatchPicker({
  options,
  value,
  onValueChange,
  label = "主题色",
  size = "default",
  className,
}: AccentSwatchPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-size={size}
      className={cn("ui-accent-swatch-picker", className)}
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={option.label}
            title={option.label}
            className="ui-accent-swatch-dot"
            style={{ backgroundColor: option.color }}
            onClick={() => onValueChange(option.value)}
          />
        );
      })}
    </div>
  );
}
