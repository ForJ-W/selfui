import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, X } from "lucide-react";
import { Spinner } from "./catalogue-display";
import { cn } from "./cn";
import { useControlSize } from "./control-context";
import { Tag } from "./index";
import { usePresence } from "./presence";
import { ScrollArea } from "./scroll-area";
import type { ControlSize } from "./types";

export type SearchSelectOption<T = unknown> = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  data?: T;
};

export type SearchSelectRenderOptionState = {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
};

export type SearchSelectRenderTagActions = {
  onRemove: () => void;
  disabled: boolean;
};

export type SearchSelectProps<T = unknown> = {
  id?: string;
  options: readonly SearchSelectOption<T>[];
  selectedOptions?: readonly SearchSelectOption<T>[];
  value: string | readonly string[] | null;
  onValueChange: (value: string | string[] | null) => void;
  multiple?: boolean;
  searchable?: boolean;
  remote?: boolean;
  loading?: boolean;
  clearable?: boolean;
  clearSearchOnSelect?: boolean;
  maxTagCount?: number;
  size?: ControlSize;
  placeholder?: string;
  emptyContent?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  onSearch?: (query: string) => void;
  filterOption?: (option: SearchSelectOption<T>, query: string) => boolean;
  renderOption?: (
    option: SearchSelectOption<T>,
    state: SearchSelectRenderOptionState,
  ) => ReactNode;
  renderTag?: (
    option: SearchSelectOption<T>,
    actions: SearchSelectRenderTagActions,
  ) => ReactNode;
  className?: string;
};

type MenuPlacement = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

function defaultFilter<T>(option: SearchSelectOption<T>, rawQuery: string) {
  const q = rawQuery.trim().toLocaleLowerCase();
  if (!q) return true;
  return [option.label, option.value, option.description ?? ""].some((part) =>
    part.toLocaleLowerCase().includes(q),
  );
}

function stepEnabledIndex<T>(
  list: readonly SearchSelectOption<T>[],
  current: number,
  direction: 1 | -1,
): number {
  if (list.length === 0) return -1;
  for (let step = 1; step <= list.length; step += 1) {
    const idx = (current + direction * step + list.length) % list.length;
    if (!list[idx]?.disabled) return idx;
  }
  return -1;
}

function findEdgeEnabledIndex<T>(
  list: readonly SearchSelectOption<T>[],
  fromEnd: boolean,
): number {
  if (fromEnd) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (!list[i]?.disabled) return i;
    }
    return -1;
  }
  return list.findIndex((item) => !item.disabled);
}

function computeMenuPlacement(anchor: HTMLElement): MenuPlacement {
  const rect = anchor.getBoundingClientRect();
  const margin = 8;
  const gap = 6;
  const maxAllowed = 260;
  const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - margin - gap);
  const spaceAbove = Math.max(0, rect.top - margin - gap);
  const showAbove = spaceBelow < 180 && spaceAbove > spaceBelow;
  const width = Math.min(
    Math.max(200, rect.width),
    Math.max(0, window.innerWidth - margin * 2),
  );
  const left = Math.min(
    Math.max(margin, rect.left),
    Math.max(margin, window.innerWidth - width - margin),
  );
  const available = showAbove ? spaceAbove : spaceBelow;
  const maxHeight = Math.max(96, Math.min(maxAllowed, available));
  const top = showAbove
    ? Math.max(margin, rect.top - gap - maxHeight)
    : Math.max(margin, Math.min(rect.bottom + gap, window.innerHeight - margin - maxHeight));
  return { top, left, width, maxHeight };
}

/**
 * Unified single/multi-select combobox with inline chips, mirror autosize input,
 * local or remote async search, custom tag/option renderers, and Portal ScrollArea menu.
 */
export function SearchSelect<T = unknown>({
  id,
  options,
  selectedOptions,
  value,
  onValueChange,
  multiple = false,
  searchable = true,
  remote = false,
  loading = false,
  clearable = false,
  clearSearchOnSelect,
  maxTagCount,
  size,
  placeholder = "请选择",
  emptyContent,
  disabled = false,
  ariaLabel,
  onSearch,
  filterOption,
  renderOption,
  renderTag,
  className,
}: SearchSelectProps<T>) {
  const resolvedSize = useControlSize(size);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listboxId = `${inputId}-listbox`;
  const shellRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const composingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const queryRef = useRef(query);
  const onSearchRef = useRef(onSearch);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  useEffect(() => {
    queryRef.current = query;
  }, [query]);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);
  const [placement, setPlacement] = useState<MenuPlacement>({
    top: 0,
    left: 0,
    width: 240,
    maxHeight: 260,
  });

  const shouldClearOnSelect = clearSearchOnSelect ?? !multiple;
  const isOpen = open && !disabled;
  const menuPresence = usePresence(isOpen);

  const setMenuNode = useCallback(
    (node: HTMLDivElement | null) => {
      menuRef.current = node;
      menuPresence.ref(node);
    },
    [menuPresence.ref],
  );

  const selectedValues = useMemo<string[]>(() => {
    if (multiple) {
      return Array.isArray(value) ? [...value] : value ? [value] : [];
    }
    if (Array.isArray(value)) return value[0] ? [value[0]] : [];
    return value ? [value] : [];
  }, [multiple, value]);

  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

  const optionMap = useMemo(() => {
    const map = new Map<string, SearchSelectOption<T>>();
    for (const opt of selectedOptions ?? []) map.set(opt.value, opt);
    for (const opt of options) map.set(opt.value, opt);
    return map;
  }, [options, selectedOptions]);

  const selectedItems = useMemo<SearchSelectOption<T>[]>(
    () =>
      selectedValues.map(
        (val) => optionMap.get(val) ?? { value: val, label: val },
      ),
    [optionMap, selectedValues],
  );

  const menuOptions = useMemo<readonly SearchSelectOption<T>[]>(() => {
    if (remote) {
      if (options.length > 0) return options;
      if (!query.trim() && selectedOptions && selectedOptions.length > 0) {
        return selectedOptions;
      }
      return [];
    }
    const matcher = filterOption ?? defaultFilter;
    return options.filter((opt) => matcher(opt, query));
  }, [filterOption, options, query, remote, selectedOptions]);

  const safeHighlighted =
    isOpen && highlightedIndex >= 0 && highlightedIndex < menuOptions.length
      ? highlightedIndex
      : -1;

  const updatePlacement = useCallback(() => {
    if (!shellRef.current) return;
    setPlacement(computeMenuPlacement(shellRef.current));
  }, []);

  useLayoutEffect(() => {
    if (!menuPresence.mounted) return;
    updatePlacement();
    const observer =
      typeof ResizeObserver !== "undefined" && shellRef.current
        ? new ResizeObserver(updatePlacement)
        : null;
    if (observer && shellRef.current) observer.observe(shellRef.current);
    window.addEventListener("resize", updatePlacement);
    window.addEventListener("scroll", updatePlacement, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement, true);
    };
  }, [
    loading,
    menuOptions.length,
    menuPresence.mounted,
    selectedItems.length,
    updatePlacement,
  ]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setHighlightedIndex(-1);
    if (queryRef.current !== "") {
      queryRef.current = "";
      setQuery("");
      onSearchRef.current?.("");
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (shellRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      closeMenu();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [closeMenu, isOpen]);

  useEffect(() => {
    if (safeHighlighted < 0) return;
    menuRef.current
      ?.querySelector<HTMLElement>(`[id="${listboxId}-opt-${safeHighlighted}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [listboxId, safeHighlighted]);

  const updateQuery = (next: string) => {
    queryRef.current = next;
    setQuery(next);
    setHighlightedIndex(-1);
    onSearch?.(next);
  };

  const commitRemove = (targetValue: string) => {
    if (disabled) return;
    if (multiple) {
      onValueChange(selectedValues.filter((item) => item !== targetValue));
    } else {
      onValueChange(null);
    }
  };

  const commitSelect = (option: SearchSelectOption<T>) => {
    if (disabled || option.disabled) return;
    if (multiple) {
      const exists = selectedSet.has(option.value);
      const next = exists
        ? selectedValues.filter((item) => item !== option.value)
        : [...selectedValues, option.value];
      onValueChange(next);
      if (shouldClearOnSelect) updateQuery("");
      inputRef.current?.focus();
    } else {
      onValueChange(option.value);
      if (shouldClearOnSelect) updateQuery("");
      closeMenu();
    }
  };

  const handleClear = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    if (disabled) return;
    onValueChange(multiple ? [] : null);
    updateQuery("");
    inputRef.current?.focus();
  };

  const handleShellClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest(".ui-tag-remove, .ui-search-select-clear, button, [data-search-select-ignore='true']")
    ) {
      return;
    }
    inputRef.current?.focus();
    if (!open) {
      setOpen(true);
      setHighlightedIndex(findEdgeEnabledIndex(menuOptions, false));
    }
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        setOpen(true);
        setHighlightedIndex(
          findEdgeEnabledIndex(menuOptions, event.key === "ArrowUp"),
        );
        return;
      }
      setHighlightedIndex((prev) =>
        stepEnabledIndex(menuOptions, prev, event.key === "ArrowDown" ? 1 : -1),
      );
      return;
    }
    if (isOpen && event.key === "Home") {
      event.preventDefault();
      setHighlightedIndex(findEdgeEnabledIndex(menuOptions, false));
      return;
    }
    if (isOpen && event.key === "End") {
      event.preventDefault();
      setHighlightedIndex(findEdgeEnabledIndex(menuOptions, true));
      return;
    }
    if (event.key === "Enter") {
      if (composingRef.current || event.nativeEvent.isComposing) return;
      if (isOpen && safeHighlighted >= 0) {
        event.preventDefault();
        const option = menuOptions[safeHighlighted];
        if (option) commitSelect(option);
      } else if (!isOpen) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
      return;
    }
    if (
      event.key === "Backspace" &&
      multiple &&
      !query &&
      selectedValues.length > 0
    ) {
      const last = selectedValues[selectedValues.length - 1];
      if (last !== undefined) commitRemove(last);
      return;
    }
    if (event.key === "Tab" && isOpen) {
      closeMenu();
    }
  };

  const visibleTags =
    maxTagCount !== undefined
      ? selectedItems.slice(0, Math.max(0, maxTagCount))
      : selectedItems;
  const overflowCount = Math.max(0, selectedItems.length - visibleTags.length);
  const singleSelected = !multiple ? selectedItems[0] : undefined;
  const showClear = clearable && selectedItems.length > 0 && !disabled;
  const resolvedPlaceholder =
    multiple
      ? selectedItems.length === 0
        ? placeholder
        : ""
      : singleSelected
        ? singleSelected.label
        : placeholder;

  return (
    <>
      <div
        ref={shellRef}
        className={cn("ui-search-select", className)}
        data-sf-component="search-select"
        data-size={resolvedSize}
        data-multiple={multiple ? "true" : undefined}
        data-open={isOpen ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        data-empty={selectedItems.length === 0 ? "true" : undefined}
        onClick={handleShellClick}
      >
        <div className="ui-search-select-body">
          {multiple && (
            <div className="ui-search-select-tags">
              {visibleTags.map((opt) => {
                const onRemove = () => commitRemove(opt.value);
                if (renderTag) {
                  return (
                    <span key={opt.value} className="ui-search-select-tag-slot">
                      {renderTag(opt, { onRemove, disabled })}
                    </span>
                  );
                }
                return (
                  <Tag
                    key={opt.value}
                    size="small"
                    disabled={disabled}
                    removeLabel={`移除 ${opt.label}`}
                    onRemove={disabled ? undefined : onRemove}
                  >
                    {opt.label}
                  </Tag>
                );
              })}
              {overflowCount > 0 && (
                <Tag size="small" tone="neutral">
                  +{overflowCount}
                </Tag>
              )}
              <span
                className="ui-search-select-input-wrap"
                data-expand={selectedItems.length === 0 ? "true" : undefined}
              >
                <span className="ui-search-select-input-mirror" aria-hidden="true">
                  {query || resolvedPlaceholder || " "}
                </span>
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  role="combobox"
                  autoComplete="off"
                  spellCheck={false}
                  readOnly={!searchable}
                  disabled={disabled}
                  value={query}
                  placeholder={resolvedPlaceholder}
                  aria-label={ariaLabel}
                  aria-autocomplete={searchable ? "list" : "none"}
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? listboxId : undefined}
                  aria-activedescendant={
                    safeHighlighted >= 0
                      ? `${listboxId}-opt-${safeHighlighted}`
                      : undefined
                  }
                  className="ui-search-select-input"
                  onCompositionStart={() => {
                    composingRef.current = true;
                  }}
                  onCompositionEnd={() => {
                    composingRef.current = false;
                  }}
                  onFocus={() => {
                    if (!disabled && !open) setOpen(true);
                  }}
                  onChange={(event) => {
                    if (!searchable) return;
                    if (!open) setOpen(true);
                    updateQuery(event.currentTarget.value);
                  }}
                  onKeyDown={handleInputKeyDown}
                />
              </span>
            </div>
          )}
          {!multiple && (
            <div className="ui-search-select-single">
              {singleSelected && !(isOpen && searchable && query) && (
                <span
                  className="ui-search-select-single-value"
                  data-dimmed={isOpen && searchable ? "true" : undefined}
                >
                  {renderTag
                    ? renderTag(singleSelected, {
                        onRemove: () => commitRemove(singleSelected.value),
                        disabled,
                      })
                    : singleSelected.label}
                </span>
              )}
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                role="combobox"
                autoComplete="off"
                spellCheck={false}
                readOnly={!searchable}
                disabled={disabled}
                value={query}
                placeholder={singleSelected ? "" : placeholder}
                aria-label={ariaLabel}
                aria-autocomplete={searchable ? "list" : "none"}
                aria-expanded={isOpen}
                aria-controls={isOpen ? listboxId : undefined}
                aria-activedescendant={
                  safeHighlighted >= 0
                    ? `${listboxId}-opt-${safeHighlighted}`
                    : undefined
                }
                data-hidden={
                  Boolean(singleSelected && !(isOpen && searchable && query))
                    ? "true"
                    : undefined
                }
                className="ui-search-select-input ui-search-select-single-input"
                onCompositionStart={() => {
                  composingRef.current = true;
                }}
                onCompositionEnd={() => {
                  composingRef.current = false;
                }}
                onFocus={() => {
                  if (!disabled && !open) setOpen(true);
                }}
                onChange={(event) => {
                  if (!searchable) return;
                  if (!open) setOpen(true);
                  updateQuery(event.currentTarget.value);
                }}
                onKeyDown={handleInputKeyDown}
              />
            </div>
          )}
        </div>
        <span className="ui-search-select-suffix">
          {loading ? (
            <Spinner size={14} label="加载中" />
          ) : showClear ? (
            <button
              type="button"
              className="ui-search-select-clear"
              aria-label="清空选项"
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleClear}
            >
              <X aria-hidden="true" />
            </button>
          ) : (
            <span className="ui-search-select-chevron" aria-hidden="true">
              <ChevronDown />
            </span>
          )}
        </span>
      </div>
      {menuPresence.mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={setMenuNode}
            className="ui-search-select-menu"
            data-state={menuPresence.state}
            style={{
              top: placement.top,
              left: placement.left,
              width: placement.width,
              maxHeight: placement.maxHeight,
              pointerEvents: menuPresence.state === "closed" ? "none" : "auto",
            }}
            aria-busy={loading || undefined}
            onAnimationEnd={menuPresence.onAnimationEnd}
            onMouseDown={(event) => event.preventDefault()}
          >
            <ScrollArea className="ui-search-select-scroll" tabIndex={-1}>
              <div
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel ?? placeholder}
                aria-multiselectable={multiple || undefined}
                className="ui-search-select-list"
              >
                {menuOptions.length === 0 ? (
                  <div className="ui-search-select-empty">
                    {loading
                      ? "搜索中…"
                      : emptyContent ?? (remote && !query.trim() ? "输入关键词搜索" : "无匹配结果")}
                  </div>
                ) : (
                  menuOptions.map((option, index) => {
                    const selected = selectedSet.has(option.value);
                    const highlighted = index === safeHighlighted;
                    return (
                      <div
                        key={option.value}
                        id={`${listboxId}-opt-${index}`}
                        role="option"
                        aria-selected={selected}
                        aria-disabled={option.disabled || undefined}
                        data-selected={selected ? "true" : undefined}
                        data-highlighted={highlighted ? "true" : undefined}
                        data-disabled={option.disabled ? "true" : undefined}
                        className="ui-search-select-option"
                        onMouseEnter={() => {
                          if (!option.disabled) setHighlightedIndex(index);
                        }}
                        onClick={() => commitSelect(option)}
                      >
                        {renderOption ? (
                          <div className="ui-search-select-option-custom">
                            {renderOption(option, {
                              selected,
                              highlighted,
                              disabled: Boolean(option.disabled),
                            })}
                          </div>
                        ) : (
                          <>
                            <span className="ui-search-select-option-text">
                              <span>{option.label}</span>
                              {option.description && <small>{option.description}</small>}
                            </span>
                            {selected && (
                              <Check
                                className="ui-search-select-check"
                                aria-hidden="true"
                              />
                            )}
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </div>,
          document.body,
        )}
    </>
  );
}
