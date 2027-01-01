import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Plus } from "lucide-react";
import { cn } from "./cn";
import { useControlSize } from "./control-context";
import { Tag, type Tone } from "./index";
import type { ControlSize } from "./types";

export type DynamicTagsProps = {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  max?: number;
  maxLength?: number;
  size?: ControlSize;
  tone?: Tone;
  addLabel?: string;
  showAddText?: boolean;
  placeholder?: string;
  disabled?: boolean;
  allowDuplicates?: boolean;
  onCreate?: (label: string) => string | null | undefined;
  validate?: (draft: string) => boolean;
  ariaLabel?: string;
  className?: string;
};

/**
 * Compact dynamic tag editor matching Naive UI NDynamicTags:
 * shows tags + dashed "+" button, swapping in-place to an auto-sized input on click.
 */
export function DynamicTags({
  value,
  onValueChange,
  max,
  maxLength,
  size,
  tone = "neutral",
  addLabel = "添加标签",
  showAddText = false,
  placeholder = "请输入标签",
  disabled = false,
  allowDuplicates = false,
  onCreate,
  validate,
  ariaLabel,
  className,
}: DynamicTagsProps) {
  const resolvedSize = useControlSize(size);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const composingRef = useRef(false);
  const ignoreBlurRef = useRef(false);
  const full = max !== undefined && value.length >= max;

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  useEffect(() => {
    if (!editing) return;
    const onCaptureKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      ignoreBlurRef.current = true;
      setDraft("");
      setEditing(false);
      window.requestAnimationFrame(() => {
        if (triggerRef.current?.isConnected) triggerRef.current.focus();
      });
    };
    document.addEventListener("keydown", onCaptureKeyDown, true);
    return () => document.removeEventListener("keydown", onCaptureKeyDown, true);
  }, [editing]);

  useEffect(() => {
    if (disabled || full) {
      setEditing(false);
      setDraft("");
    }
  }, [disabled, full]);

  const commit = useCallback(
    (raw: string): boolean => {
      if (disabled || full) return false;
      const trimmed = raw.trim();
      if (!trimmed) return false;
      const created = onCreate ? onCreate(trimmed) : trimmed;
      if (!created) return false;
      const normalized = created.trim();
      if (!normalized) return false;
      if (validate && !validate(normalized)) return false;
      if (!allowDuplicates && value.includes(normalized)) return false;
      onValueChange([...value, normalized]);
      return true;
    },
    [allowDuplicates, disabled, full, onCreate, onValueChange, validate, value],
  );

  const openInput = () => {
    if (disabled || full) return;
    ignoreBlurRef.current = false;
    setDraft("");
    setEditing(true);
  };

  const restoreTriggerFocus = () => {
    window.requestAnimationFrame(() => {
      if (triggerRef.current?.isConnected) triggerRef.current.focus();
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      ignoreBlurRef.current = true;
      setDraft("");
      setEditing(false);
      restoreTriggerFocus();
      return;
    }
    if (event.key === "Enter") {
      if (composingRef.current || event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      ignoreBlurRef.current = true;
      commit(draft);
      setDraft("");
      setEditing(false);
      restoreTriggerFocus();
    }
  };

  const handleBlur = () => {
    if (ignoreBlurRef.current) {
      ignoreBlurRef.current = false;
      return;
    }
    if (draft.trim()) commit(draft);
    setDraft("");
    setEditing(false);
  };

  const handleRemove = (index: number) => {
    if (disabled) return;
    onValueChange(value.filter((_, idx) => idx !== index));
  };

  return (
    <div
      className={cn("ui-dynamic-tags", className)}
      data-sf-component="dynamic-tags"
      data-size={resolvedSize}
      data-disabled={disabled ? "true" : undefined}
      role="group"
      aria-label={ariaLabel}
    >
      {value.length > 0 && (
        <ul className="ui-dynamic-tags-list" aria-label={ariaLabel ?? "已添加标签"}>
          {value.map((tag, index) => (
            <li key={`${index}:${tag}`}>
              <Tag
                size={resolvedSize}
                tone={tone}
                disabled={disabled}
                removeLabel={`移除 ${tag}`}
                onRemove={disabled ? undefined : () => handleRemove(index)}
              >
                {tag}
              </Tag>
            </li>
          ))}
        </ul>
      )}
      {!disabled && !full &&
        (editing ? (
          <span className="ui-dynamic-tags-input-wrap" data-size={resolvedSize}>
            <span className="ui-dynamic-tags-input-mirror" aria-hidden="true">
              {draft || placeholder || " "}
            </span>
            <input
              ref={inputRef}
              type="text"
              className="ui-dynamic-tags-input"
              aria-label={addLabel}
              value={draft}
              maxLength={maxLength}
              placeholder={placeholder}
              onCompositionStart={() => {
                composingRef.current = true;
              }}
              onCompositionEnd={() => {
                composingRef.current = false;
              }}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
            />
          </span>
        ) : (
          <button
            ref={triggerRef}
            type="button"
            className="ui-dynamic-tags-add"
            data-size={resolvedSize}
            data-text={showAddText ? "true" : undefined}
            aria-label={addLabel}
            title={addLabel}
            onClick={openInput}
          >
            <Plus aria-hidden="true" />
            {showAddText && <span>{addLabel}</span>}
          </button>
        ))}
    </div>
  );
}
