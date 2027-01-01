import { Moon, Sun } from "lucide-react";
import { cn } from "./cn";

export type ThemeSceneToggleProps = {
  dark: boolean;
  onToggle: () => void;
  label?: string;
  size?: "small" | "default" | "large";
  className?: string;
};

export function ThemeSceneToggle({
  dark,
  onToggle,
  label,
  size = "default",
  className,
}: ThemeSceneToggleProps) {
  const iconSize = size === "small" ? 15 : size === "large" ? 22 : 18;
  const accessibleLabel = label ?? (dark ? "切换浅色模式" : "切换深色模式");
  return (
    <button
      type="button"
      className={cn("ui-theme-scene-btn", className)}
      data-size={size}
      aria-pressed={dark}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      onClick={onToggle}
    >
      <span className="ui-theme-scene" data-dark={dark ? "true" : "false"} aria-hidden="true">
        <span className="ui-theme-scene-bg">
          <span className="ui-theme-scene-clouds">
            <span className="ui-theme-scene-cloud ui-theme-scene-cloud-1" />
            <span className="ui-theme-scene-cloud ui-theme-scene-cloud-2" />
            <span className="ui-theme-scene-cloud ui-theme-scene-cloud-3" />
          </span>
          <span className="ui-theme-scene-stars">
            <span className="ui-theme-scene-star ui-theme-scene-star-1" />
            <span className="ui-theme-scene-star ui-theme-scene-star-2" />
            <span className="ui-theme-scene-star ui-theme-scene-star-3" />
            <span className="ui-theme-scene-star ui-theme-scene-star-4" />
            <span className="ui-theme-scene-star ui-theme-scene-star-5" />
          </span>
        </span>
        <span className="ui-theme-scene-celestial">
          <span className="ui-theme-scene-sun">
            <Sun size={iconSize} fill="currentColor" strokeWidth={1.8} />
          </span>
          <span className="ui-theme-scene-moon">
            <Moon size={iconSize} fill="currentColor" strokeWidth={1.5} />
            <span className="ui-theme-scene-moon-glow" />
          </span>
        </span>
        <span className="ui-theme-scene-horizon" />
      </span>
    </button>
  );
}
